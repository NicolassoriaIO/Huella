import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { MensajeError } from "../componentes/MensajeError";
import { useSesion } from "../contexto/sesion";

const claseInput =
  "w-full rounded-xl border border-[#cfdcd5] bg-white px-3.5 py-2.5 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15";

export function Login() {
  const { usuario, cargando, iniciarSesion } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estadoUbicacion = ubicacion.state as { desde?: string } | null;
  const destino = estadoUbicacion?.desde ?? "/panel/animales";

  if (cargando) {
    return <EstadoCarga mensaje="Verificando sesión..." />;
  }

  if (usuario !== null) {
    return <Navigate to={destino} replace />;
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setError(null);

    try {
      await iniciarSesion({
        correo: correo.trim().toLowerCase(),
        password,
      });
      navegar(destino, { replace: true });
    } catch (errorCapturado) {
      setError(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo iniciar sesión. Intentá nuevamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2 md:items-center">
      <section className="hidden rounded-3xl bg-superficie p-8 md:block">
        <p className="text-xs font-semibold uppercase tracking-wide text-primario">
          Panel de refugios
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-tight text-primario">
          Cuidá a los animales desde tu refugio
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-secundario">
          Ingresá para ver los animales de tu refugio, crear nuevas fichas y
          revisar las solicitudes de adopción recibidas.
        </p>
        <div className="mt-8 rounded-2xl bg-white/70 p-4 text-xs leading-relaxed text-secundario">
          El acceso está reservado para personas autorizadas por cada refugio.
        </div>
      </section>

      <section className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-primario">
          Iniciar sesión
        </p>
        <h2 className="mt-2 text-2xl font-bold text-texto">
          Acceso para refugios
        </h2>
        <p className="mt-2 text-sm text-secundario">
          Ingresá con el correo y la contraseña de tu cuenta.
        </p>

        <form onSubmit={manejarEnvio} className="mt-6 space-y-5">
          {error !== null && <MensajeError mensaje={error} />}

          <div>
            <label
              htmlFor="correo"
              className="mb-1.5 block text-sm font-semibold text-texto"
            >
              Correo electrónico
            </label>
            <input
              id="correo"
              type="email"
              required
              autoComplete="email"
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              placeholder="refugio@correo.com"
              className={claseInput}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-semibold text-texto"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
              placeholder="Ingresá tu contraseña"
              className={claseInput}
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="inline-flex w-full items-center justify-center rounded-xl bg-primario px-5 py-3 text-sm font-semibold text-white transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-secundario">
          <Link
            to="/"
            className="font-semibold text-primario transition hover:text-primario-oscuro"
          >
            ← Volver al catálogo
          </Link>
        </p>
      </section>
    </div>
  );
}
