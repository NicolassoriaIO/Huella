import type { Refugio, RegistroRefugioDatos } from "../tipos";
import { solicitar } from "./http";

export function listarRefugios(): Promise<Refugio[]> {
  return solicitar<Refugio[]>("/refugios");
}

export function registrarRefugio(
  datos: RegistroRefugioDatos,
): Promise<Refugio> {
  return solicitar<Refugio>("/refugios/registro", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}
