import type { Refugio } from "../tipos";
import { solicitar } from "./http";

export function listarRefugiosAdmin(): Promise<Refugio[]> {
  return solicitar<Refugio[]>("/admin/refugios");
}

export function cambiarActivoRefugio(
  id: number,
  activo: boolean,
): Promise<Refugio> {
  return solicitar<Refugio>(`/admin/refugios/${id}/activo`, {
    method: "PATCH",
    body: JSON.stringify({ activo }),
  });
}
