import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { beforeAll, afterAll, beforeEach, describe, it, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { RefugiosModule } from '../src/refugios/refugios.module.js';

// Configuración exclusiva de pruebas: nunca se usa DB_NAME para escribir.
await ConfigModule.forRoot();
const config = new ConfigService();
const database = 'huella_test';
const schema = `prueba_refugios_${randomUUID().replaceAll('-', '')}`;
const table = `"${schema}"."refugios"`;
const options = {
  type: 'postgres' as const,
  host: config.getOrThrow<string>('DB_HOST'),
  port: Number(config.getOrThrow<string>('DB_PORT')),
  username: config.getOrThrow<string>('DB_USER'),
  password: config.getOrThrow<string>('DB_PASSWORD'),
  database,
  synchronize: false,
  connectTimeoutMS: 5000,
};

describe('Refugios: HTTP y PostgreSQL real en huella_test', () => {
  let app: INestApplication | undefined;
  let datos: DataSource | undefined;
  let schemaCreado = false;

  beforeAll(async () => {
    datos = new DataSource(options);
    await datos.initialize();
    const [conexion] = await datos.query('SELECT current_database() AS nombre');
    if (conexion.nombre !== database || conexion.nombre === config.get('DB_NAME')) {
      throw new Error('Se detuvo la suite: la base no es exclusiva de pruebas.');
    }

    // El nombre es generado localmente y no contiene entradas del usuario.
    await datos.query(`CREATE SCHEMA "${schema}"`);
    schemaCreado = true;
    await datos.query(`
      CREATE TABLE ${table} (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nombre VARCHAR(255) NOT NULL,
        descripcion VARCHAR(255),
        ciudad VARCHAR(80) NOT NULL,
        correo VARCHAR(150) NOT NULL,
        telefono VARCHAR(30) NOT NULL,
        activo BOOLEAN NOT NULL DEFAULT FALSE,
        creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const modulo = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          ...options,
          schema,
          autoLoadEntities: true,
          retryAttempts: 1,
        }),
        RefugiosModule,
      ],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  }, 20000);

  beforeEach(async () => {
    await datos!.query(`TRUNCATE TABLE ${table} RESTART IDENTITY`);
  });

  afterAll(async () => {
    try {
      if (app) await app.close();
    } finally {
      if (datos?.isInitialized) {
        try {
          // Solo se elimina el esquema temporal que creó esta misma suite.
          if (schemaCreado && /^prueba_refugios_[a-f0-9]{32}$/.test(schema)) {
            await datos.query(`DROP SCHEMA "${schema}" CASCADE`);
          }
        } finally {
          await datos.destroy();
        }
      }
    }
  }, 15000);

  async function insertar(
    nombre: string,
    activo: boolean,
    descripcion: string | null = null,
    fecha = '2026-12-01T12:00:00.000Z',
  ): Promise<number> {
    const [fila] = await datos!.query(
      `INSERT INTO ${table}
       (nombre, ciudad, correo, telefono, activo, descripcion, creado_en)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [nombre, 'Santa Cruz', 'prueba@example.org', '76000000', activo, descripcion, fecha],
    );
    return fila.id;
  }

  function consultar() {
    return request(app!.getHttpServer()).get('/api/refugios');
  }

  it('CP-01: HTTP 200 incluye el refugio activo de la base real', async () => {
    const id = await insertar('Refugio activo', true);

    const respuesta = await consultar().expect(200).expect('Content-Type', /json/);

    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0]).toMatchObject({ id, nombre: 'Refugio activo', activo: true });
  });

  it('CP-02: excluye el inactivo y lo incluye tras habilitarlo', async () => {
    const id = await insertar('Refugio por habilitar', false);
    expect((await consultar().expect(200)).body).toEqual([]);

    await datos!.query(`UPDATE ${table} SET activo = TRUE WHERE id = $1`, [id]);

    expect((await consultar().expect(200)).body.map((fila: { id: number }) => fila.id))
      .toEqual([id]);
  });

  it('CP-03: en un conjunto mixto solo aparecen los dos activos', async () => {
    const primero = await insertar('Activo A', true);
    await insertar('Inactivo', false);
    const segundo = await insertar('Activo B', true);

    const respuesta = await consultar().expect(200);
    const ids = respuesta.body.map((fila: { id: number }) => fila.id).sort((a: number, b: number) => a - b);

    expect(ids).toEqual([primero, segundo].sort((a, b) => a - b));
  });

  it('CP-04: una tabla realmente vacía responde HTTP 200 y []', async () => {
    const respuesta = await consultar().expect(200);
    expect(respuesta.body).toEqual([]);
  });

  it('CP-05: conserva descripcion=null en la respuesta JSON', async () => {
    await insertar('Sin descripción', true, null);
    const respuesta = await consultar().expect(200);

    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0]).toHaveProperty('descripcion', null);
  });

  it('CP-06: mapea creado_en a creadoEn y conserva el instante UTC', async () => {
    const fecha = '2026-12-01T12:00:00.000Z';
    await insertar('Con fecha conocida', true, null, fecha);
    const respuesta = await consultar().expect(200);

    expect(respuesta.body[0].creadoEn).toBe(fecha);
    expect(respuesta.body[0]).not.toHaveProperty('creado_en');
  });

  it('CP-10: consultar por HTTP no cambia los registros de la tabla', async () => {
    await insertar('Activo sin cambios', true, 'Descripción ficticia');
    await insertar('Inactivo sin cambios', false);
    const antes = await datos!.query(`SELECT * FROM ${table} ORDER BY id`);

    await consultar().expect(200);

    const despues = await datos!.query(`SELECT * FROM ${table} ORDER BY id`);
    expect(despues).toEqual(antes);
  });

  it('Q-04: P95 local de 30 peticiones con 100 refugios no supera 1 segundo', async () => {
    for (let numero = 1; numero <= 100; numero++) {
      await insertar(`Refugio ficticio ${numero}`, true);
    }
    for (let numero = 0; numero < 5; numero++) {
      await consultar().expect(200);
    }

    const tiempos: number[] = [];
    for (let numero = 0; numero < 30; numero++) {
      const inicio = performance.now();
      const respuesta = await consultar().expect(200);
      tiempos.push(performance.now() - inicio);
      expect(respuesta.body).toHaveLength(100);
    }
    const ordenados = [...tiempos].sort((a, b) => a - b);
    const p95 = ordenados[Math.ceil(0.95 * ordenados.length) - 1]!;
    console.log(`Q-04: ${JSON.stringify({
      base: database,
      registros: 100,
      clientes: 1,
      calentamiento: 5,
      peticiones: 30,
      p95Ms: Number(p95.toFixed(2)),
      minimoMs: Number(ordenados[0]!.toFixed(2)),
      maximoMs: Number(ordenados.at(-1)!.toFixed(2)),
    })}`);
    expect(p95).toBeLessThanOrEqual(1000);
  }, 20000);
});
