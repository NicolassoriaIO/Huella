import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { useSesion } from "../contexto/sesion";

const enlaceBase =
  "rounded-full px-4 py-2 transition hover:bg-superficie hover:text-primario";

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
      <header className="sticky top-0 z-20 border-b border-[#e7eee9] bg-white/95 backdrop-blur">
        <div className="bg-primario text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] font-semibold sm:px-6 sm:text-xs">
            <p className="tracking-wide">
              Adopción responsable en Santa Cruz de la Sierra
            </p>
            <Link
              to="/catalogo"
              className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold transition hover:bg-white/25 sm:text-xs"
            >
              Ver animales
            </Link>
          </div>
        </div>

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/logo-huella.svg"
              alt=""
              className="h-12 w-12 shrink-0"
            />
            <span className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-primario">
                Huella
              </span>
              <span className="block text-[11px] font-medium text-secundario">
                Adopción responsable
              </span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm font-semibold">
            <Link to="/" className={`${enlaceBase} text-secundario`}>
              Inicio
            </Link>
            <Link to="/catalogo" className={`${enlaceBase} text-secundario`}>
              Catálogo
            </Link>

            {usuario !== null ? (
              <>
                {usuario.rol === "ADMIN" ? (
                  <Link
                    to="/admin/refugios"
                    className={`${enlaceBase} text-secundario`}
                  >
                    Refugios
                  </Link>
                ) : (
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
                  </>
                )}
                <span className="hidden px-2 text-xs font-medium text-secundario lg:inline">
                  {usuario.correo}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void manejarSalida();
                  }}
                  disabled={saliendo}
                  className="rounded-full border border-primario/20 px-4 py-2 font-semibold text-primario transition hover:bg-superficie disabled:opacity-60"
                >
                  {saliendo ? "Saliendo..." : "Cerrar sesión"}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-full bg-primario px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-primario-oscuro"
              >
                Ingresar
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-[#e7eee9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-7 text-sm text-secundario sm:px-6">
          <div>
            <p className="font-extrabold text-primario">Huella</p>
            <p className="mt-1 text-xs">
              Adopciones responsables en Santa Cruz de la Sierra.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold">
            <Link to="/" className="transition hover:text-primario">
              Inicio
            </Link>
            <Link to="/catalogo" className="transition hover:text-primario">
              Catálogo
            </Link>
            <Link to="/login" className="transition hover:text-primario">
              Acceso para refugios
            </Link>
          </div>
          <p className="text-xs">Hecho en Santa Cruz, Bolivia.</p>
        </div>
      </footer>
    </div>
  );
}
