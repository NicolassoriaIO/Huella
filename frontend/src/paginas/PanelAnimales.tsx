import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  cambiarEstadoAnimal,
  cambiarPublicacionAnimal,
  crearAnimal,
  listarAnimalesPanel,
} from "../api/panel.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { EtiquetaEstado } from "../componentes/EtiquetaEstado";
import { ImagenAnimal } from "../componentes/ImagenAnimal";
import { MensajeError } from "../componentes/MensajeError";
import type { Animal, CrearAnimalDatos, Especie } from "../tipos";
import { capitalizar, formatearFecha } from "../utilidades/formato";

interface FormularioAnimal {
  nombre: string;
  especie: Especie;
  raza: string;
  descripcion: string;
  fotoUrl: string;
}

const FORMULARIO_VACIO: FormularioAnimal = {
  nombre: "",
  especie: "PERRO",
  raza: "",
  descripcion: "",
  fotoUrl: "",
};

const claseInput =
  "w-full rounded-2xl border border-[#cfdcd5] bg-white px-4 py-3 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15";

export function PanelAnimales() {
  const [animales, setAnimales] = useState<Animal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [formulario, setFormulario] =
    useState<FormularioAnimal>(FORMULARIO_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const lista = await listarAnimalesPanel();

        if (activo) {
          setAnimales(lista);
        }
      } catch (errorCapturado) {
        if (activo) {
          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudieron cargar los animales del refugio.",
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
  }, [recarga]);

  function actualizarTexto(
    campo: "nombre" | "raza" | "descripcion" | "fotoUrl",
    valor: string,
  ) {
    setFormulario((previo) => ({ ...previo, [campo]: valor }));
  }

  function alternarFormulario() {
    setMostrarFormulario((abierto) => !abierto);
    setErrorFormulario(null);
    setExito(null);
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    setErrorFormulario(null);
    setExito(null);

    try {
      const datos: CrearAnimalDatos = {
        nombre: formulario.nombre.trim(),
        especie: formulario.especie,
      };

      if (formulario.raza.trim() !== "") {
        datos.raza = formulario.raza.trim();
      }
      if (formulario.descripcion.trim() !== "") {
        datos.descripcion = formulario.descripcion.trim();
      }
      if (formulario.fotoUrl.trim() !== "") {
        datos.fotoUrl = formulario.fotoUrl.trim();
      }

      const nuevo = await crearAnimal(datos);
      setAnimales((previos) => [nuevo, ...previos]);
      setFormulario({ ...FORMULARIO_VACIO });
      setMostrarFormulario(false);
      setExito("Animal creado. Queda en recuperación y sin publicar.");
    } catch (errorCapturado) {
      setErrorFormulario(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo crear el animal.",
      );
    } finally {
      setGuardando(false);
    }
  }

  async function manejarCambioEstado(
    id: number,
    estado: "EN_RECUPERACION" | "DISPONIBLE",
  ) {
    setActualizandoId(id);
    setErrorAccion(null);
    setExito(null);

    try {
      const actualizado = await cambiarEstadoAnimal(id, estado);
      setAnimales((previos) =>
        previos.map((animal) => (animal.id === id ? actualizado : animal)),
      );
      setExito("Estado del animal actualizado.");
    } catch (errorCapturado) {
      setErrorAccion(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo cambiar el estado del animal.",
      );
    } finally {
      setActualizandoId(null);
    }
  }

  async function manejarCambioPublicacion(id: number, publicado: boolean) {
    setActualizandoId(id);
    setErrorAccion(null);
    setExito(null);

    try {
      const actualizado = await cambiarPublicacionAnimal(id, publicado);
      setAnimales((previos) =>
        previos.map((animal) => (animal.id === id ? actualizado : animal)),
      );
      setExito(
        publicado
          ? "Animal publicado. Para aparecer en el catálogo también debe estar disponible."
          : "Animal despublicado. Ya no se mostrará en el catálogo.",
      );
    } catch (errorCapturado) {
      setErrorAccion(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo cambiar la publicación del animal.",
      );
    } finally {
      setActualizandoId(null);
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-5 rounded-[2.5rem] bg-superficie p-6 sm:p-9">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primario">
            Panel del refugio
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-texto sm:text-4xl">
            Animales del refugio
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secundario">
            Revisá los animales registrados y sumá nuevos integrantes. Los
            animales nuevos se crean en recuperación y no se publican
            automáticamente.
          </p>
        </div>

        <button
          type="button"
          onClick={alternarFormulario}
          className="inline-flex items-center justify-center rounded-full bg-primario px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro"
        >
          {mostrarFormulario ? "Cerrar formulario" : "Nuevo animal"}
        </button>
      </div>

      {exito !== null && (
        <div
          role="status"
          className="rounded-2xl border border-[#b9cfc1] bg-superficie px-4 py-3 text-sm font-medium text-primario"
        >
          {exito}
        </div>
      )}

      {errorAccion !== null && <MensajeError mensaje={errorAccion} />}

      {mostrarFormulario && (
        <section className="rounded-[2.5rem] border border-black/5 bg-white p-6 shadow-sm sm:p-9">
          <h2 className="text-2xl font-extrabold text-texto">Nuevo animal</h2>
          <p className="mt-1 text-sm text-secundario">
            Completá la ficha básica. El refugio se asigna automáticamente
            desde tu sesión.
          </p>

          <form onSubmit={manejarEnvio} className="mt-6 space-y-5">
            {errorFormulario !== null && (
              <MensajeError mensaje={errorFormulario} />
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="animal-nombre"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Nombre
                </label>
                <input
                  id="animal-nombre"
                  type="text"
                  required
                  maxLength={150}
                  value={formulario.nombre}
                  onChange={(evento) =>
                    actualizarTexto("nombre", evento.target.value)
                  }
                  placeholder="Ej. Luna"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="animal-especie"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Especie
                </label>
                <select
                  id="animal-especie"
                  value={formulario.especie}
                  onChange={(evento) =>
                    setFormulario((previo) => ({
                      ...previo,
                      especie: evento.target.value as Especie,
                    }))
                  }
                  className={claseInput}
                >
                  <option value="PERRO">Perro</option>
                  <option value="GATO">Gato</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="animal-raza"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  Raza <span className="font-normal text-secundario">(opcional)</span>
                </label>
                <input
                  id="animal-raza"
                  type="text"
                  maxLength={50}
                  value={formulario.raza}
                  onChange={(evento) =>
                    actualizarTexto("raza", evento.target.value)
                  }
                  placeholder="Ej. Mestizo"
                  className={claseInput}
                />
              </div>

              <div>
                <label
                  htmlFor="animal-foto"
                  className="mb-1.5 block text-sm font-semibold text-texto"
                >
                  URL de la foto{" "}
                  <span className="font-normal text-secundario">(opcional)</span>
                </label>
                <input
                  id="animal-foto"
                  type="url"
                  maxLength={300}
                  value={formulario.fotoUrl}
                  onChange={(evento) =>
                    actualizarTexto("fotoUrl", evento.target.value)
                  }
                  placeholder="https://..."
                  className={claseInput}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="animal-descripcion"
                className="mb-1.5 block text-sm font-semibold text-texto"
              >
                Descripción{" "}
                <span className="font-normal text-secundario">(opcional)</span>
              </label>
              <textarea
                id="animal-descripcion"
                rows={4}
                value={formulario.descripcion}
                onChange={(evento) =>
                  actualizarTexto("descripcion", evento.target.value)
                }
                placeholder="Contá su personalidad, cuidados y lo que necesita para ser feliz."
                className={`${claseInput} resize-y`}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={guardando}
                className="inline-flex items-center justify-center rounded-full bg-primario px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
              >
                {guardando ? "Guardando..." : "Guardar animal"}
              </button>
              <button
                type="button"
                onClick={alternarFormulario}
                className="inline-flex items-center justify-center rounded-full border border-primario/20 bg-white px-6 py-3 text-sm font-bold text-primario transition hover:bg-superficie"
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      {cargando ? (
        <EstadoCarga mensaje="Cargando animales del refugio..." />
      ) : error !== null ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => setRecarga((valor) => valor + 1)}
        />
      ) : animales.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-primario/20 bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-texto">
            Tu refugio todavía no tiene animales registrados
          </p>
          <p className="mt-2 text-sm text-secundario">
            Cuando crees el primero, aparecerá acá con su estado actual.
          </p>
          <button
            type="button"
            onClick={() => setMostrarFormulario(true)}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-primario px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro"
          >
            Crear el primer animal
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {animales.map((animal) => (
            <article
              key={animal.id}
              className="overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <ImagenAnimal
                fotoUrl={animal.fotoUrl}
                nombre={animal.nombre}
                className="h-44 w-full"
              />
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <EtiquetaEstado estado={animal.estado} />
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                      animal.publicado
                        ? "bg-[#E9F0E7] text-[#285C48]"
                        : "bg-[#F3F4F6] text-[#65766D]"
                    }`}
                  >
                    {animal.publicado ? "Publicado" : "No publicado"}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-texto">
                  {animal.nombre}
                </h2>
                <p className="text-sm text-secundario">
                  {capitalizar(animal.especie)}
                  {animal.raza !== null && animal.raza !== ""
                    ? ` · ${animal.raza}`
                    : ""}
                </p>

                {animal.descripcion !== null &&
                  animal.descripcion !== "" && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-secundario">
                      {animal.descripcion}
                    </p>
                  )}

                <p className="mt-4 text-xs text-secundario">
                  Registrado el {formatearFecha(animal.creadoEn)}
                </p>

                {(() => {
                  const actualizando = actualizandoId === animal.id;
                  const esAdoptado = animal.estado === "ADOPTADO";
                  const visibleEnCatalogo =
                    animal.publicado && animal.estado === "DISPONIBLE";

                  return (
                    <div className="mt-4 space-y-3 border-t border-[#e6eee9] pt-4">
                      <div>
                        <label
                          htmlFor={`estado-animal-${animal.id}`}
                          className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-secundario"
                        >
                          Estado
                        </label>
                        <select
                          id={`estado-animal-${animal.id}`}
                          value={animal.estado}
                          disabled={actualizando || esAdoptado}
                          onChange={(evento) => {
                            void manejarCambioEstado(
                              animal.id,
                              evento.target.value as
                                | "EN_RECUPERACION"
                                | "DISPONIBLE",
                            );
                          }}
                          className="w-full rounded-xl border border-[#cfdcd5] bg-white px-3 py-2 text-sm font-semibold text-texto outline-none transition focus:border-primario focus:ring-2 focus:ring-primario/15 disabled:cursor-not-allowed disabled:bg-fondo disabled:text-secundario"
                        >
                          <option value="EN_RECUPERACION">
                            En recuperación
                          </option>
                          <option value="DISPONIBLE">Disponible</option>
                          {esAdoptado && (
                            <option value="ADOPTADO">Adoptado</option>
                          )}
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={
                          actualizando || (esAdoptado && !animal.publicado)
                        }
                        onClick={() => {
                          void manejarCambioPublicacion(
                            animal.id,
                            !animal.publicado,
                          );
                        }}
                        className={
                          animal.publicado
                            ? "inline-flex w-full items-center justify-center rounded-full border border-primario/25 bg-white px-4 py-2.5 text-sm font-bold text-primario transition hover:bg-superficie disabled:cursor-not-allowed disabled:opacity-60"
                            : "inline-flex w-full items-center justify-center rounded-full bg-primario px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
                        }
                      >
                        {actualizando
                          ? "Actualizando..."
                          : animal.publicado
                            ? "Despublicar"
                            : "Publicar"}
                      </button>

                      {visibleEnCatalogo ? (
                        <p className="text-xs font-semibold text-primario">
                          Visible en el catálogo público.
                        </p>
                      ) : animal.publicado ? (
                        <p className="text-xs leading-relaxed text-secundario">
                          Publicado, pero no se muestra hasta que el estado sea
                          Disponible.
                        </p>
                      ) : (
                        <p className="text-xs leading-relaxed text-secundario">
                          Para aparecer en el catálogo debe estar Disponible y
                          publicado.
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
