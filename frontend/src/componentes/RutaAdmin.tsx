import { Navigate, Outlet, useLocation } from "react-router";
import { useSesion } from "../contexto/sesion";
import { EstadoCarga } from "./EstadoCarga";

export function RutaAdmin() {
  const { usuario, cargando } = useSesion();
  const ubicacion = useLocation();

  if (cargando) {
    return <EstadoCarga mensaje="Verificando sesión..." />;
  }

  if (usuario === null) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: ubicacion.pathname }}
      />
    );
  }

  if (usuario.rol !== "ADMIN") {
    return <Navigate to="/panel/animales" replace />;
  }

  return <Outlet />;
}
