import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { MensajeError } from "../componentes/MensajeError";
import { useSesion } from "../contexto/sesion";

const claseInput =
  "w-full rounded-2xl border border-[#cfdcd5] bg-white px-4 py-3 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15";

export function Login() {
  const { usuario, cargando, iniciarSesion } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const estadoUbicacion = ubicacion.state as { desde?: string } | null;
  const destinoBase = estadoUbicacion?.desde ?? "/panel/animales";
  const destino =
    usuario?.rol === "ADMIN" ? "/admin/refugios" : destinoBase;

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
      const usuarioActual = await iniciarSesion({
        correo: correo.trim().toLowerCase(),
        password,
      });
      const destinoFinal =
        usuarioActual.rol === "ADMIN"
          ? "/admin/refugios"
          : usuarioActual.refugioId === null
            ? "/"
            : destinoBase;
      navegar(destinoFinal, { replace: true });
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
      <section className="relative hidden overflow-hidden rounded-[2.5rem] bg-primario p-8 text-white shadow-sm md:block">
        <span
          className="pointer-events-none absolute -bottom-6 -right-4 rotate-12 text-[8rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/75">
            Panel de refugios
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Cuidá a los animales desde tu refugio
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Ingresá para ver los animales de tu refugio, crear nuevas fichas y
            revisar las solicitudes de adopción recibidas.
          </p>
          <div className="mt-8 rounded-3xl bg-white/10 p-4 text-xs leading-relaxed text-white/80 ring-1 ring-white/15">
            El acceso está reservado para personas autorizadas por cada
            refugio.
          </div>
        </div>
      </section>

      <section className="rounded-[2.5rem] border border-black/5 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-primario">
          Iniciar sesión
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-texto">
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
            className="inline-flex w-full items-center justify-center rounded-full bg-primario px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-secundario">
          ¿Tu refugio todavía no está registrado?{" "}
          <Link
            to="/registro-refugio"
            className="font-bold text-primario transition hover:text-primario-oscuro"
          >
            Registralo acá
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-secundario">
          <Link
            to="/catalogo"
            className="font-semibold text-primario transition hover:text-primario-oscuro"
          >
            ← Volver al catálogo
          </Link>
        </p>
      </section>
    </div>
  );
}
