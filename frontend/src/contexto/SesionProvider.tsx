import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  cerrarSesionApi,
  iniciarSesionApi,
  obtenerSesionApi,
} from "../api/auth.api";
import type { Credenciales, Usuario } from "../tipos";
import { SesionContext } from "./sesion";

interface Props {
  children: ReactNode;
}

export function SesionProvider({ children }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const recargarSesion = useCallback(async () => {
    setCargando(true);
    try {
      const usuarioActual = await obtenerSesionApi();
      setUsuario(usuarioActual);
    } catch {
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    obtenerSesionApi()
      .then((usuarioActual) => {
        if (activo) {
          setUsuario(usuarioActual);
        }
      })
      .catch(() => {
        if (activo) {
          setUsuario(null);
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (credenciales: Credenciales) => {
    const respuesta = await iniciarSesionApi(credenciales);
    setUsuario(respuesta.usuario);
    return respuesta.usuario;
  }, []);

  const cerrarSesion = useCallback(async () => {
    await cerrarSesionApi();
    setUsuario(null);
  }, []);

  return (
    <SesionContext.Provider
      value={{ usuario, cargando, iniciarSesion, cerrarSesion, recargarSesion }}
    >
      {children}
    </SesionContext.Provider>
  );
}
