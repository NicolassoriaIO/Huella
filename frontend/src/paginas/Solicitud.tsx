import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import { obtenerAnimal } from "../api/animales.api";
import { crearSolicitud } from "../api/solicitudes.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { EtiquetaEstado } from "../componentes/EtiquetaEstado";
import { ImagenAnimal } from "../componentes/ImagenAnimal";
import { MensajeError } from "../componentes/MensajeError";
import type { Animal, Solicitud as SolicitudCreada } from "../tipos";
import { capitalizar } from "../utilidades/formato";

interface FormularioSolicitud {
  nombre: string;
  telefono: string;
  correo: string;
  zona: string;
  motivacion: string;
}

const FORMULARIO_VACIO: FormularioSolicitud = {
  nombre: "",
  telefono: "",
  correo: "",
  zona: "",
  motivacion: "",
};

const claseInput =
  "w-full rounded-2xl border border-[#cfdcd5] bg-white px-4 py-3 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15";

export function Solicitud() {
  const { id } = useParams();
  const idNumero = Number(id);
  const idValido = Number.isInteger(idNumero) && idNumero > 0;

  const [animal, setAnimal] = useState<Animal | null>(null);
  const [cargando, setCargando] = useState(idValido);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  const [formulario, setFormulario] =
    useState<FormularioSolicitud>(FORMULARIO_VACIO);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [solicitudCreada, setSolicitudCreada] =
    useState<SolicitudCreada | null>(null);

  useEffect(() => {
    if (!idValido) {
      return;
    }

    let activo = true;

    async function cargar() {
      setCargando(true);
      setErrorCarga(null);

      try {
        const animalActual = await obtenerAnimal(idNumero);

        if (activo) {
          setAnimal(animalActual);
        }
      } catch (errorCapturado) {
        if (activo) {
          setErrorCarga(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudo cargar el animal.",
          );
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    void cargar();

    return () => {
      activo = false;
    };
  }, [idNumero, idValido]);

  function cambiarCampo(campo: keyof FormularioSolicitud, valor: string) {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!idValido || animal === null) {
      return;
    }

    setEnviando(true);
    setErrorEnvio(null);

    try {
      const creada = await crearSolicitud({
        animalId: idNumero,
        nombre: formulario.nombre.trim(),
        telefono: formulario.telefono.trim(),
        correo: formulario.correo.trim().toLowerCase(),
        zona: formulario.zona.trim(),
        motivacion: formulario.motivacion.trim(),
      });

      setSolicitudCreada(creada);
    } catch (errorCapturado) {
      setErrorEnvio(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo enviar la solicitud. Intentá nuevamente.",
      );
    } finally {
      setEnviando(false);
    }
  }

  const errorMostrado = idValido ? errorCarga : "Animal no encontrado";

  if (cargando) {
    return <EstadoCarga mensaje="Preparando el formulario..." />;
  }

  if (errorMostrado !== null || animal === null) {
    return (
      <div className="space-y-4">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primario transition hover:text-primario-oscuro"
        >
          ← Volver al catálogo
        </Link>
        <MensajeError mensaje={errorMostrado ?? "Animal no encontrado"} />
      </div>
    );
  }

  if (solicitudCreada !== null) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 rounded-[2.5rem] border border-black/5 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-superficie text-2xl text-primario">
          ✓
        </div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primario">
          Solicitud enviada
        </p>
        <h1 className="text-2xl font-bold text-texto sm:text-3xl">
          Gracias por querer adoptar a {animal.nombre}
        </h1>
        <p className="mx-auto max-w-lg text-sm leading-relaxed text-secundario">
          Tu solicitud quedó registrada con el número{" "}
          <span className="font-semibold text-texto">
            #{solicitudCreada.id}
          </span>{" "}
          y está pendiente de revisión por el refugio. Se pondrán en contacto
          con vos usando los datos que enviaste.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/animales/${animal.id}`}
            className="inline-flex items-center justify-center rounded-full border border-primario/20 bg-white px-5 py-2.5 text-sm font-bold text-primario transition hover:bg-superficie"
          >
            Volver a la ficha
          </Link>
          <Link
            to="/catalogo"
            className="inline-flex items-center justify-center rounded-full bg-primario px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primario-oscuro"
          >
            Ver más animales
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to={`/animales/${animal.id}`}
        className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-primario shadow-sm transition hover:bg-superficie"
      >
        ← Volver a la ficha
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="rounded-[2.5rem] border border-black/5 bg-white p-6 shadow-sm sm:p-10 lg:col-span-2">
          <p className="text-xs font-bold uppercase tracking-widest text-primario">
            Formulario de adopción
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-texto sm:text-4xl">
            Quiero adoptar a {animal.nombre}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-secundario">
            Completá tus datos. El refugio revisará la solicitud y se comunicará
            con vos.
          </p>

          <form onSubmit={manejarEnvio} className="mt-7 space-y-5">
            {errorEnvio !== null && <MensajeError mensaje={errorEnvio} />}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Nombre y apellido
                </label>
                <input
                  id="nombre"
                  type="text"
                  required
                  maxLength={150}
                  autoComplete="name"
                  value={formulario.nombre}
                  onChange={(evento) =>
                    cambiarCampo("nombre", evento.target.value)
                  }
                  placeholder="Ej. Ana Pérez"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="telefono"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Teléfono
                </label>
                <input
                  id="telefono"
                  type="tel"
                  required
                  maxLength={30}
                  autoComplete="tel"
                  value={formulario.telefono}
                  onChange={(evento) =>
                    cambiarCampo("telefono", evento.target.value)
                  }
                  placeholder="Ej. 700 12345"
                  className={claseInput}
                />
              </div>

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
                  maxLength={150}
                  autoComplete="email"
                  value={formulario.correo}
                  onChange={(evento) =>
                    cambiarCampo("correo", evento.target.value)
                  }
                  placeholder="nombre@correo.com"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="zona"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Zona o barrio
                </label>
                <input
                  id="zona"
                  type="text"
                  required
                  maxLength={150}
                  autoComplete="address-level3"
                  value={formulario.zona}
                  onChange={(evento) =>
                    cambiarCampo("zona", evento.target.value)
                  }
                  placeholder="Ej. Equipetrol"
                  className={claseInput}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="motivacion"
                className="mb-1.5 block text-sm font-semibold text-texto"
              >
                ¿Por qué querés adoptar a {animal.nombre}?
              </label>
              <textarea
                id="motivacion"
                required
                rows={5}
                value={formulario.motivacion}
                onChange={(evento) =>
                  cambiarCampo("motivacion", evento.target.value)
                }
                placeholder="Contanos un poco sobre tu hogar, tu experiencia con animales y por qué este es un buen lugar para él o ella."
                className={`${claseInput} resize-y`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex items-center justify-center rounded-full bg-primario px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
              >
                {enviando ? "Enviando solicitud..." : "Enviar solicitud"}
              </button>
              <p className="text-xs text-secundario">
                Solo se acepta una solicitud por correo para cada animal.
              </p>
            </div>
          </form>
        </section>

        <aside className="h-fit rounded-[2.5rem] border border-black/5 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-secundario">
            Animal seleccionado
          </p>
          <ImagenAnimal
            fotoUrl={animal.fotoUrl}
            nombre={animal.nombre}
            className="mt-4 h-44 w-full rounded-2xl"
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <EtiquetaEstado estado={animal.estado} />
            <span className="rounded-full bg-fondo px-2.5 py-1 text-xs font-semibold text-secundario">
              {capitalizar(animal.especie)}
              {animal.raza !== null && animal.raza !== ""
                ? ` · ${animal.raza}`
                : ""}
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-texto">{animal.nombre}</h2>
          {animal.descripcion !== null && animal.descripcion !== "" && (
            <p className="mt-2 text-sm leading-relaxed text-secundario">
              {animal.descripcion}
            </p>
          )}
          <div className="mt-5 rounded-2xl bg-fondo p-3 text-xs leading-relaxed text-secundario">
            El refugio recibirá tu solicitud como pendiente y decidirá si
            aprueba o rechaza la adopción.
          </div>
        </aside>
      </div>
    </div>
  );
}
