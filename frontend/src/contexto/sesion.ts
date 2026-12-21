import { createContext, useContext } from "react";
import type { Credenciales, Usuario } from "../tipos";

export interface ContextoSesion {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (credenciales: Credenciales) => Promise<Usuario>;
  cerrarSesion: () => Promise<void>;
  recargarSesion: () => Promise<void>;
}

export const SesionContext = createContext<ContextoSesion | null>(null);

export function useSesion(): ContextoSesion {
  const contexto = useContext(SesionContext);

  if (contexto === null) {
    throw new Error("useSesion debe usarse dentro de SesionProvider");
  }

  return contexto;
}
