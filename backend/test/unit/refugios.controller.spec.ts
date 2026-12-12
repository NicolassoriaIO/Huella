import { describe, it, expect, vi } from "vitest";
import { Test } from "@nestjs/testing";
import { RefugiosController } from "../../src/refugios/refugios.controller.js";
import { RefugiosService } from "../../src/refugios/refugios.service.js";
import type { Refugio } from "../../src/refugios/entities/refugio.entity.js";

async function prepararControlador() {
  const servicio = {
    listarActivos: vi.fn<RefugiosService["listarActivos"]>(),
  };
  const modulo = await Test.createTestingModule({
    controllers: [RefugiosController],
    providers: [{ provide: RefugiosService, useValue: servicio }],
  }).compile();

  return {
    controlador: modulo.get(RefugiosController),
    servicio,
    cerrar: () => modulo.close(),
  };
}

describe("RefugiosController: delegación del listado", () => {
  it("CP-09: llama una vez al servicio y devuelve su resultado", async () => {
    const contexto = await prepararControlador();
    const refugios: Refugio[] = [
      {
        id: 3,
        nombre: "Refugio de prueba",
        ciudad: "Santa Cruz",
        correo: "prueba@example.org",
        telefono: "76000003",
        descripcion: null,
        activo: true,
        creadoEn: new Date("2026-12-03T12:00:00Z"),
      },
    ];
    contexto.servicio.listarActivos.mockResolvedValue(refugios);

    try {
      expect(await contexto.controlador.listar()).toEqual(refugios);
      expect(contexto.servicio.listarActivos).toHaveBeenCalledTimes(1);
      expect(contexto.servicio.listarActivos).toHaveBeenCalledWith();
    } finally {
      await contexto.cerrar();
    }
  });

  it("UA-03: conserva el rechazo del servicio sin fabricar una respuesta exitosa", async () => {
    const contexto = await prepararControlador();
    const error = new Error("Fallo simulado del servicio");
    contexto.servicio.listarActivos.mockRejectedValue(error);

    try {
      await expect(contexto.controlador.listar()).rejects.toBe(error);
    } finally {
      await contexto.cerrar();
    }
  });
});
