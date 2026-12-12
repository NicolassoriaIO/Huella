import { describe, it, expect, vi } from "vitest";
import { RefugiosService } from "../../src/refugios/refugios.service.js";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Refugio } from "../../src/refugios/entities/refugio.entity.js";

// Solo se reemplaza el acceso a datos. El servicio que se prueba es el real.
async function prepararServicio() {
  const repositorio = {
    find: vi.fn<Repository<Refugio>["find"]>().mockResolvedValue([]),
  };
  const modulo = await Test.createTestingModule({
    providers: [
      RefugiosService,
      { provide: getRepositoryToken(Refugio), useValue: repositorio },
    ],
  }).compile();

  return {
    servicio: modulo.get(RefugiosService),
    repositorio,
    cerrar: () => modulo.close(),
  };
}

describe("RefugiosService: listado público", () => {
  it("CP-07: solicita una sola consulta con el filtro activo=true", async () => {
    const contexto = await prepararServicio();
    try {
      await contexto.servicio.listarActivos();

      expect(contexto.repositorio.find).toHaveBeenCalledTimes(1);
      expect(contexto.repositorio.find).toHaveBeenCalledWith({
        where: { activo: true },
      });
    } finally {
      await contexto.cerrar();
    }
  });

  it("CP-08: devuelve los refugios entregados por el repositorio sin alterar sus campos", async () => {
    const contexto = await prepararServicio();
    const refugios: Refugio[] = [
      {
        id: 1,
        nombre: "Refugio de prueba A",
        ciudad: "Santa Cruz",
        correo: "a@example.org",
        telefono: "76000001",
        descripcion: null,
        activo: true,
        creadoEn: new Date("2026-12-01T12:00:00Z"),
      },
      {
        id: 2,
        nombre: "Refugio de prueba B",
        ciudad: "Santa Cruz",
        correo: "b@example.org",
        telefono: "76000002",
        descripcion: "Descripción ficticia",
        activo: true,
        creadoEn: new Date("2026-12-02T12:00:00Z"),
      },
    ];
    contexto.repositorio.find.mockResolvedValue(refugios);

    try {
      const resultado = await contexto.servicio.listarActivos();

      expect(resultado).toEqual(refugios);
      expect(resultado).toHaveLength(2);
      expect(resultado[0]?.descripcion).toBeNull();
    } finally {
      await contexto.cerrar();
    }
  });

  it("UA-01: devuelve un arreglo vacío cuando el repositorio no encuentra coincidencias", async () => {
    const contexto = await prepararServicio();
    try {
      expect(await contexto.servicio.listarActivos()).toEqual([]);
    } finally {
      await contexto.cerrar();
    }
  });

  it("UA-02: propaga un error del repositorio sin convertirlo en un listado vacío", async () => {
    const contexto = await prepararServicio();
    const error = new Error("Fallo simulado del repositorio");
    contexto.repositorio.find.mockRejectedValue(error);

    try {
      await expect(contexto.servicio.listarActivos()).rejects.toBe(error);
    } finally {
      await contexto.cerrar();
    }
  });
});
