import { randomUUID } from 'node:crypto';
import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { AnimalesModule } from '../src/animales/animales.module.js';
import { RefugiosModule } from '../src/refugios/refugios.module.js';

await ConfigModule.forRoot();
const config = new ConfigService();
const database = 'huella_test';
const schema = `prueba_animales_${randomUUID().replaceAll('-', '')}`;
const refugios = `"${schema}"."refugios"`;
const animales = `"${schema}"."animales"`;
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

describe('Animales: catálogo y ficha con PostgreSQL real', () => {
  let datos: DataSource | undefined;
  let app: INestApplication | undefined;
  let schemaCreado = false;

  beforeAll(async () => {
    datos = new DataSource(options);
    await datos.initialize();
    const [conexion] = await datos.query('SELECT current_database() AS nombre');
    if (conexion.nombre !== database || conexion.nombre === config.get('DB_NAME')) {
      throw new Error('Base no exclusiva de pruebas: se detuvo la preparación.');
    }

    await datos.query(`CREATE SCHEMA "${schema}"`);
    schemaCreado = true;
    await datos.query(`
      CREATE TABLE ${refugios} (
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
    await datos.query(`
      CREATE TABLE ${animales} (
        id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        refugio_id INTEGER NOT NULL REFERENCES ${refugios}(id),
        nombre VARCHAR(150) NOT NULL,
        especie VARCHAR(50) NOT NULL CHECK (especie IN ('PERRO', 'GATO')),
        raza VARCHAR(50),
        descripcion TEXT,
        estado VARCHAR(50) NOT NULL DEFAULT 'EN_RECUPERACION'
          CHECK (estado IN ('EN_RECUPERACION', 'DISPONIBLE', 'ADOPTADO')),
        publicado BOOLEAN NOT NULL DEFAULT FALSE,
        foto_url VARCHAR(300),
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
        AnimalesModule,
      ],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  }, 20000);

  beforeEach(async () => {
    // Ambas tablas pertenecen al esquema exclusivo creado por esta suite.
    await datos!.query(`TRUNCATE TABLE ${animales}, ${refugios} RESTART IDENTITY`);
  });

  afterAll(async () => {
    try {
      if (app) await app.close();
    } finally {
      if (datos?.isInitialized) {
        try {
          if (schemaCreado && /^prueba_animales_[a-f0-9]{32}$/.test(schema)) {
            await datos.query(`DROP SCHEMA "${schema}" CASCADE`);
          }
        } finally {
          await datos.destroy();
        }
      }
    }
  }, 15000);

  async function insertarRefugio(activo: boolean): Promise<number> {
    const [fila] = await datos!.query(
      `INSERT INTO ${refugios} (nombre, ciudad, correo, telefono, activo)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      ['Refugio ficticio', 'Santa Cruz', 'prueba@example.org', '76000000', activo],
    );
    return fila.id;
  }

  async function insertarAnimal(
    refugioId: number,
    publicado = true,
    estado = 'DISPONIBLE',
  ): Promise<number> {
    const [fila] = await datos!.query(
      `INSERT INTO ${animales}
       (refugio_id, nombre, especie, publicado, estado, creado_en)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [refugioId, 'Luna de prueba', 'GATO', publicado, estado, '2026-12-01T12:00:00.000Z'],
    );
    return fila.id;
  }

  it('AN-01 / PF-01: el catálogo excluye ocultos, no disponibles y refugios inactivos', async () => {
    const activo = await insertarRefugio(true);
    const inactivo = await insertarRefugio(false);
    const visible = await insertarAnimal(activo);
    await insertarAnimal(activo, false);
    await insertarAnimal(activo, true, 'EN_RECUPERACION');
    await insertarAnimal(activo, true, 'ADOPTADO');
    await insertarAnimal(inactivo);

    const respuesta = await request(app!.getHttpServer()).get('/api/animales').expect(200);

    expect(respuesta.body).toHaveLength(1);
    expect(respuesta.body[0]).toMatchObject({ id: visible, refugioId: activo, estado: 'DISPONIBLE', publicado: true });
  });

  it('AN-02: catálogo realmente vacío devuelve HTTP 200 y []', async () => {
    const respuesta = await request(app!.getHttpServer()).get('/api/animales').expect(200);
    expect(respuesta.body).toEqual([]);
  });

  it('AN-03 / PF-02: ficha pública devuelve un objeto con campos y fecha correctos', async () => {
    const refugioId = await insertarRefugio(true);
    const id = await insertarAnimal(refugioId);

    const respuesta = await request(app!.getHttpServer()).get(`/api/animales/${id}`).expect(200);

    expect(Array.isArray(respuesta.body)).toBe(false);
    expect(respuesta.body).toEqual({
      id,
      refugioId,
      nombre: 'Luna de prueba',
      especie: 'GATO',
      raza: null,
      descripcion: null,
      estado: 'DISPONIBLE',
      fotoUrl: null,
      publicado: true,
      creadoEn: '2026-12-01T12:00:00.000Z',
    });
  });

  it('AN-04 / PF-02: ID entero inexistente responde 404 sin datos de un animal', async () => {
    const respuesta = await request(app!.getHttpServer()).get('/api/animales/999999').expect(404);
    expect(respuesta.body).toMatchObject({ statusCode: 404, message: 'Animal no encontrado' });
    expect(respuesta.body).not.toHaveProperty('nombre');
  });

  it('AN-05: ID no numérico responde 400, no 404 ni 500', async () => {
    const respuesta = await request(app!.getHttpServer()).get('/api/animales/abc').expect(400);
    expect(respuesta.body).toMatchObject({ statusCode: 400, error: 'Bad Request' });
  });

  const ocultos = [
    { nombre: 'animal no publicado', refugioActivo: true, publicado: false, estado: 'DISPONIBLE' },
    { nombre: 'animal en recuperación', refugioActivo: true, publicado: true, estado: 'EN_RECUPERACION' },
    { nombre: 'animal adoptado', refugioActivo: true, publicado: true, estado: 'ADOPTADO' },
    { nombre: 'animal de refugio inactivo', refugioActivo: false, publicado: true, estado: 'DISPONIBLE' },
  ];
  for (const caso of ocultos) {
    it(`AN-06: ficha de ${caso.nombre} responde 404 aunque se conozca su ID`, async () => {
      const refugioId = await insertarRefugio(caso.refugioActivo);
      const id = await insertarAnimal(refugioId, caso.publicado, caso.estado);

      const respuesta = await request(app!.getHttpServer()).get(`/api/animales/${id}`).expect(404);

      expect(respuesta.body).toMatchObject({ statusCode: 404, message: 'Animal no encontrado' });
      expect(respuesta.body).not.toHaveProperty('nombre');
    });
  }
});
