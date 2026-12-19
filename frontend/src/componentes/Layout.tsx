import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { useSesion } from "../contexto/sesion";

const enlaceBase =
  "rounded-lg px-3 py-2 transition hover:bg-superficie hover:text-primario";

export function Layout() {
  const { usuario, cerrarSesion } = useSesion();
  const navigate = useNavigate();
  const [saliendo, setSaliendo] = useState(false);

  async function manejarSalida() {
    setSaliendo(true);
    try {
      await cerrarSesion();
      navigate("/");
    } catch {
      navigate("/login");
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-fondo text-texto">
      <header className="sticky top-0 z-20 border-b border-[#dbe5df] bg-fondo/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primario text-sm font-bold text-white">
              H
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold text-primario">
                Huella
              </span>
              <span className="block text-[11px] text-secundario">
                Adopción responsable
              </span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
            <Link to="/" className={`${enlaceBase} text-secundario`}>
              Catálogo
            </Link>

            {usuario !== null ? (
              <>
                <Link
                  to="/panel/animales"
                  className={`${enlaceBase} text-secundario`}
                >
                  Panel de animales
                </Link>
                <Link
                  to="/panel/solicitudes"
                  className={`${enlaceBase} text-secundario`}
                >
                  Solicitudes
                </Link>
                <span className="hidden px-2 text-xs text-secundario lg:inline">
                  {usuario.correo}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void manejarSalida();
                  }}
                  disabled={saliendo}
                  className="rounded-lg border border-primario/20 px-3 py-2 font-semibold text-primario transition hover:bg-superficie disabled:opacity-60"
                >
                  {saliendo ? "Saliendo..." : "Cerrar sesión"}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-primario px-4 py-2 font-semibold text-white transition hover:bg-primario-oscuro"
              >
                Ingresar
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#dbe5df] px-4 py-6 text-center text-xs text-secundario">
        Huella · Adopciones responsables en Santa Cruz de la Sierra
      </footer>
    </div>
  );
}
