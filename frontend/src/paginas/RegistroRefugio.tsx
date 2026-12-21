import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { registrarRefugio } from "../api/refugios.api";
import { MensajeError } from "../componentes/MensajeError";
import type { Refugio } from "../tipos";

interface FormularioRegistro {
  nombre: string;
  ciudad: string;
  telefono: string;
  correoContacto: string;
  descripcion: string;
  correoAcceso: string;
  password: string;
  confirmarPassword: string;
}

const FORMULARIO_VACIO: FormularioRegistro = {
  nombre: "",
  ciudad: "",
  telefono: "",
  correoContacto: "",
  descripcion: "",
  correoAcceso: "",
  password: "",
  confirmarPassword: "",
};

const claseInput =
  "w-full rounded-2xl border border-[#cfdcd5] bg-white px-4 py-3 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15";

export function RegistroRefugio() {
  const [formulario, setFormulario] =
    useState<FormularioRegistro>(FORMULARIO_VACIO);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refugioCreado, setRefugioCreado] = useState<Refugio | null>(null);

  function actualizarCampo(campo: keyof FormularioRegistro, valor: string) {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);

    if (formulario.password !== formulario.confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (formulario.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setEnviando(true);

    try {
      const datos = {
        nombre: formulario.nombre.trim(),
        ciudad: formulario.ciudad.trim(),
        telefono: formulario.telefono.trim(),
        correoContacto: formulario.correoContacto.trim().toLowerCase(),
        correoAcceso: formulario.correoAcceso.trim().toLowerCase(),
        password: formulario.password,
        ...(formulario.descripcion.trim() !== ""
          ? { descripcion: formulario.descripcion.trim() }
          : {}),
      };

      const refugio = await registrarRefugio(datos);
      setRefugioCreado(refugio);
    } catch (errorCapturado) {
      setError(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo registrar el refugio. Intentá nuevamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  if (refugioCreado !== null) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 rounded-[2.5rem] border border-black/5 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-superficie text-2xl text-primario">
          ✓
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-primario">
          Registro enviado
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-texto">
          {refugioCreado.nombre} ya está registrado
        </h1>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-secundario">
          Creamos el refugio y tu cuenta de acceso con el correo{" "}
          <span className="font-semibold text-texto">
            {formulario.correoAcceso.trim().toLowerCase()}
          </span>
          . El refugio queda <strong>pendiente de aprobación</strong>: cuando el
          administrador lo active, vas a poder iniciar sesión y tus animales
          aparecerán en el catálogo público.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full border border-primario/20 bg-white px-5 py-2.5 text-sm font-bold text-primario transition hover:bg-superficie"
          >
            Volver al inicio
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-full bg-primario px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primario-oscuro"
          >
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <section className="relative hidden overflow-hidden rounded-[2.5rem] bg-primario p-8 text-white shadow-sm lg:block">
        <span
          className="pointer-events-none absolute -bottom-6 -right-4 rotate-12 text-[8rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-white/75">
            Sumate a Huella
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Registrá tu refugio
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Creá una cuenta para tu refugio y gestioná los animales y las
            solicitudes de adopción desde un solo lugar.
          </p>

          <div className="mt-8 space-y-4 text-sm text-white/80">
            <p className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/15">
              1. Completá los datos del refugio y tu cuenta de acceso.
            </p>
            <p className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/15">
              2. Un administrador revisa el registro y activa el refugio.
            </p>
            <p className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/15">
              3. Iniciás sesión, cargás tus animales y los publicás en el
              catálogo.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[2.5rem] border border-black/5 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-primario">
          Nuevo refugio
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-texto">
          Crear cuenta de refugio
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-secundario">
          Los campos marcados son obligatorios. El acceso se habilita cuando el
          administrador aprueba el refugio.
        </p>

        <form onSubmit={manejarEnvio} className="mt-6 space-y-6">
          {error !== null && <MensajeError mensaje={error} />}

          <fieldset className="space-y-4">
            <legend className="text-sm font-extrabold text-texto">
              Datos del refugio
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="refugio-nombre"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Nombre del refugio
                </label>
                <input
                  id="refugio-nombre"
                  type="text"
                  required
                  maxLength={255}
                  value={formulario.nombre}
                  onChange={(evento) =>
                    actualizarCampo("nombre", evento.target.value)
                  }
                  placeholder="Ej. Refugio Patitas Felices"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="refugio-ciudad"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Ciudad
                </label>
                <input
                  id="refugio-ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={formulario.ciudad}
                  onChange={(evento) =>
                    actualizarCampo("ciudad", evento.target.value)
                  }
                  placeholder="Ej. Santa Cruz de la Sierra"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="refugio-telefono"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Teléfono de contacto
                </label>
                <input
                  id="refugio-telefono"
                  type="tel"
                  required
                  maxLength={30}
                  value={formulario.telefono}
                  onChange={(evento) =>
                    actualizarCampo("telefono", evento.target.value)
                  }
                  placeholder="Ej. 700 00000"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="refugio-correo-contacto"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Correo de contacto
                </label>
                <input
                  id="refugio-correo-contacto"
                  type="email"
                  required
                  maxLength={150}
                  value={formulario.correoContacto}
                  onChange={(evento) =>
                    actualizarCampo("correoContacto", evento.target.value)
                  }
                  placeholder="contacto@refugio.com"
                  className={claseInput}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="refugio-descripcion"
                className="mb-1.5 block text-sm font-semibold text-texto"
              >
                Descripción{" "}
                <span className="font-normal text-secundario">(opcional)</span>
              </label>
              <textarea
                id="refugio-descripcion"
                rows={3}
                maxLength={255}
                value={formulario.descripcion}
                onChange={(evento) =>
                  actualizarCampo("descripcion", evento.target.value)
                }
                placeholder="Contá brevemente la labor de tu refugio."
                className={`${claseInput} resize-y`}
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-[#e6eee9] pt-6">
            <legend className="text-sm font-extrabold text-texto">
              Cuenta de acceso
            </legend>

            <div>
              <label
                htmlFor="refugio-correo-acceso"
                className="mb-1.5 block text-sm font-semibold text-texto"
              >
                Correo de acceso
              </label>
              <input
                id="refugio-correo-acceso"
                type="email"
                required
                maxLength={150}
                autoComplete="email"
                value={formulario.correoAcceso}
                onChange={(evento) =>
                  actualizarCampo("correoAcceso", evento.target.value)
                }
                placeholder="refugio@correo.com"
                className={claseInput}
              />
              <p className="mt-1.5 text-xs text-secundario">
                Con este correo vas a iniciar sesión cuando el refugio esté
                activo.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="refugio-password"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Contraseña
                </label>
                <input
                  id="refugio-password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={formulario.password}
                  onChange={(evento) =>
                    actualizarCampo("password", evento.target.value)
                  }
                  placeholder="Mínimo 8 caracteres"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="refugio-confirmar-password"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Confirmar contraseña
                </label>
                <input
                  id="refugio-confirmar-password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={formulario.confirmarPassword}
                  onChange={(evento) =>
                    actualizarCampo("confirmarPassword", evento.target.value)
                  }
                  placeholder="Repetí la contraseña"
                  className={claseInput}
                />
              </div>
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={enviando}
              className="inline-flex items-center justify-center rounded-full bg-primario px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enviando ? "Registrando refugio..." : "Registrar refugio"}
            </button>

            <Link
              to="/login"
              className="text-sm font-semibold text-primario transition hover:text-primario-oscuro"
            >
              Ya tengo una cuenta
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
