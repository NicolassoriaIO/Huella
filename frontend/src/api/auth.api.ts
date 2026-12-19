import type { Credenciales, Usuario } from "../tipos";
import { solicitar } from "./http";

export function iniciarSesionApi(
  credenciales: Credenciales,
): Promise<{ usuario: Usuario }> {
  return solicitar<{ usuario: Usuario }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credenciales),
  });
}

export function cerrarSesionApi(): Promise<{ message: string }> {
  return solicitar<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}

export function obtenerSesionApi(): Promise<Usuario> {
  return solicitar<Usuario>("/auth/me");
}
