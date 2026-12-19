import type { Refugio } from "../tipos";
import { solicitar } from "./http";

export function listarRefugios(): Promise<Refugio[]> {
  return solicitar<Refugio[]>("/refugios");
}
