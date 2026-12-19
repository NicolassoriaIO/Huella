import type { CrearSolicitudDatos, Solicitud } from "../tipos";
import { solicitar } from "./http";

export function crearSolicitud(datos: CrearSolicitudDatos): Promise<Solicitud> {
  return solicitar<Solicitud>("/solicitudes", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}
