import { useEffect, useState } from "react";
import {
  cambiarEstadoSolicitud,
  listarSolicitudesPanel,
} from "../api/panel.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { EtiquetaEstado } from "../componentes/EtiquetaEstado";
import { MensajeError } from "../componentes/MensajeError";
import type { CambiarEstadoDatos, Solicitud } from "../tipos";
import { capitalizar, formatearFecha } from "../utilidades/formato";

export function PanelSolicitudes() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [notas, setNotas] = useState<Record<number, string>>({});
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const lista = await listarSolicitudesPanel();

        if (activo) {
          setSolicitudes(lista);
        }
      } catch (errorCapturado) {
        if (activo) {
          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudieron cargar las solicitudes recibidas.",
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

  async function manejarCambio(
    id: number,
    estado: "APROBADA" | "RECHAZADA",
  ) {
    setProcesandoId(id);
    setErrorAccion(null);

    try {
      const datos: CambiarEstadoDatos = { estado };
      const nota = notas[id]?.trim();

      if (nota !== undefined && nota !== "") {
        datos.notaInterna = nota;
      }

      const actualizada = await cambiarEstadoSolicitud(id, datos);
      setSolicitudes((previas) =>
        previas.map((solicitud) =>
          solicitud.id === id
            ? {
                ...solicitud,
                ...actualizada,
                animal: actualizada.animal ?? solicitud.animal,
              }
            : solicitud,
        ),
      );
      setNotas((previas) => ({ ...previas, [id]: "" }));
    } catch (errorCapturado) {
      setErrorAccion(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo actualizar la solicitud.",
      );
    } finally {
      setProcesandoId(null);
    }
  }

  const pendientes = solicitudes.filter(
    (solicitud) => solicitud.estado === "PENDIENTE",
  ).length;

  return (
    <div className="space-y-7">
      <div className="rounded-[2.5rem] bg-superficie p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-primario">
          Panel del refugio
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-texto sm:text-4xl">
          Solicitudes recibidas
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secundario">
          Revisá las solicitudes de adopción de los animales de tu refugio y
          aprobá o rechazá las que están pendientes.
        </p>
      </div>

      {errorAccion !== null && <MensajeError mensaje={errorAccion} />}

      {cargando ? (
        <EstadoCarga mensaje="Cargando solicitudes recibidas..." />
      ) : error !== null ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => setRecarga((valor) => valor + 1)}
        />
      ) : solicitudes.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-primario/20 bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-texto">
            Todavía no recibiste solicitudes
          </p>
          <p className="mt-2 text-sm text-secundario">
            Cuando alguien quiera adoptar un animal de tu refugio, su solicitud
            aparecerá acá.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-secundario">
            {pendientes === 1
              ? "Hay 1 solicitud pendiente de revisión."
              : `Hay ${pendientes} solicitudes pendientes de revisión.`}
          </p>

          <div className="space-y-5">
            {solicitudes.map((solicitud) => {
              const procesando = procesandoId === solicitud.id;

              return (
                <article
                  key={solicitud.id}
                  className="rounded-[2rem] border border-black/5 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-texto">
                          {solicitud.animal?.nombre ??
                            `Animal #${solicitud.animalId}`}
                        </h2>
                        <EtiquetaEstado
                          estado={solicitud.estado}
                          tipo="solicitud"
                        />
                      </div>
                      <p className="mt-1 text-sm text-secundario">
                        Solicitud #{solicitud.id}
                        {solicitud.animal !== undefined && (
                          <>
                            {" "}
                            · {capitalizar(solicitud.animal.especie)}
                            {solicitud.animal.raza !== null &&
                            solicitud.animal.raza !== ""
                              ? ` · ${solicitud.animal.raza}`
                              : ""}
                          </>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-secundario">
                        Recibida el {formatearFecha(solicitud.creadoEn)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div className="rounded-2xl bg-fondo p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-secundario">
                        Datos de la persona
                      </p>
                      <dl className="mt-3 space-y-1.5 text-sm">
                        <div>
                          <dt className="sr-only">Nombre</dt>
                          <dd className="font-semibold text-texto">
                            {solicitud.nombre}
                          </dd>
                        </div>
                        <div className="text-secundario">
                          <dt className="sr-only">Correo</dt>
                          <dd>{solicitud.correo}</dd>
                        </div>
                        <div className="text-secundario">
                          <dt className="sr-only">Teléfono</dt>
                          <dd>{solicitud.telefono}</dd>
                        </div>
                        <div className="text-secundario">
                          <dt className="sr-only">Zona</dt>
                          <dd>{solicitud.zona}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="rounded-2xl bg-fondo p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-secundario">
                        Motivación
                      </p>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-texto">
                        {solicitud.motivacion}
                      </p>
                    </div>
                  </div>

                  {solicitud.notaInterna !== null &&
                    solicitud.notaInterna !== "" && (
                      <div className="mt-4 rounded-2xl border border-primario/10 bg-superficie/60 p-4 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-secundario">
                          Nota interna
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-texto">
                          {solicitud.notaInterna}
                        </p>
                      </div>
                    )}

                  {solicitud.estado === "PENDIENTE" ? (
                    <div className="mt-5 border-t border-[#e6eee9] pt-5">
                      <label
                        htmlFor={`nota-${solicitud.id}`}
                        className="mb-1.5 block text-sm font-semibold text-texto"
                      >
                        Nota interna{" "}
                        <span className="font-normal text-secundario">
                          (opcional)
                        </span>
                      </label>
                      <textarea
                        id={`nota-${solicitud.id}`}
                        rows={2}
                        value={notas[solicitud.id] ?? ""}
                        onChange={(evento) =>
                          setNotas((previas) => ({
                            ...previas,
                            [solicitud.id]: evento.target.value,
                          }))
                        }
                        placeholder="Podés dejar una observación sobre esta solicitud."
                        className="w-full resize-y rounded-2xl border border-[#cfdcd5] bg-white px-4 py-3 text-sm text-texto outline-none transition placeholder:text-secundario/70 focus:border-primario focus:ring-2 focus:ring-primario/15"
                      />

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={procesando}
                          onClick={() => {
                            void manejarCambio(solicitud.id, "APROBADA");
                          }}
                          className="inline-flex items-center justify-center rounded-full bg-primario px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {procesando ? "Procesando..." : "Aprobar solicitud"}
                        </button>
                        <button
                          type="button"
                          disabled={procesando}
                          onClick={() => {
                            void manejarCambio(solicitud.id, "RECHAZADA");
                          }}
                          className="inline-flex items-center justify-center rounded-full border border-[#d9a79f] bg-white px-5 py-2.5 text-sm font-bold text-[#8a3328] transition hover:bg-[#fff7f5] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Rechazar solicitud
                        </button>
                        <p className="text-xs text-secundario">
                          Aprobar una solicitud no cambia el estado del animal.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 border-t border-[#e6eee9] pt-4 text-xs text-secundario">
                      Esta solicitud ya fue procesada.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
