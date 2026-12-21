import { useEffect, useState } from "react";
import {
  cambiarActivoRefugio,
  listarRefugiosAdmin,
} from "../api/admin.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { MensajeError } from "../componentes/MensajeError";
import type { Refugio } from "../tipos";
import { formatearFecha } from "../utilidades/formato";

export function AdminRefugios() {
  const [refugios, setRefugios] = useState<Refugio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const lista = await listarRefugiosAdmin();

        if (activo) {
          setRefugios(lista);
        }
      } catch (errorCapturado) {
        if (activo) {
          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudieron cargar los refugios.",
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

  async function manejarCambio(id: number, activoNuevo: boolean) {
    setActualizandoId(id);
    setErrorAccion(null);
    setExito(null);

    try {
      const actualizado = await cambiarActivoRefugio(id, activoNuevo);
      setRefugios((previos) =>
        previos.map((refugio) =>
          refugio.id === id ? actualizado : refugio,
        ),
      );
      setExito(
        activoNuevo
          ? "Refugio activado. Su cuenta de acceso ya puede iniciar sesión y puede aparecer en el catálogo público."
          : "Refugio desactivado. Su cuenta de acceso quedó inhabilitada y sus animales no se muestran en el catálogo público.",
      );
    } catch (errorCapturado) {
      setErrorAccion(
        errorCapturado instanceof Error
          ? errorCapturado.message
          : "No se pudo actualizar el refugio.",
      );
    } finally {
      setActualizandoId(null);
    }
  }

  const activos = refugios.filter((refugio) => refugio.activo).length;

  return (
    <div className="space-y-7">
      <div className="rounded-[2.5rem] bg-primario p-6 text-white shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-white/75">
          Panel de administración
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Refugios registrados
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
          Desde acá podés activar o desactivar refugios. Al activar un refugio
          también se habilita su cuenta de acceso; solo los refugios activos
          aparecen en el catálogo público y muestran sus animales.
        </p>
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

      {cargando ? (
        <EstadoCarga mensaje="Cargando refugios..." />
      ) : error !== null ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => setRecarga((valor) => valor + 1)}
        />
      ) : refugios.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-primario/20 bg-white p-10 text-center shadow-sm">
          <p className="text-lg font-semibold text-texto">
            No hay refugios registrados
          </p>
          <p className="mt-2 text-sm text-secundario">
            Cuando se cargue un refugio en la base, aparecerá acá para que
            puedas activarlo.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-secundario">
            {activos === 1
              ? "Hay 1 refugio activo."
              : `Hay ${activos} refugios activos de ${refugios.length} registrados.`}
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            {refugios.map((refugio) => {
              const actualizando = actualizandoId === refugio.id;

              return (
                <article
                  key={refugio.id}
                  className="rounded-[2rem] border border-black/5 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-texto">
                        {refugio.nombre}
                      </h2>
                      <p className="mt-1 text-sm text-secundario">
                        {refugio.ciudad}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                        refugio.activo
                          ? "bg-[#E9F0E7] text-[#285C48]"
                          : "bg-[#F3F4F6] text-[#65766D]"
                      }`}
                    >
                      {refugio.activo ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  {refugio.descripcion !== null &&
                    refugio.descripcion !== "" && (
                      <p className="mt-3 text-sm leading-relaxed text-secundario">
                        {refugio.descripcion}
                      </p>
                    )}

                  <dl className="mt-4 space-y-1 text-sm text-secundario">
                    <div>
                      <dt className="sr-only">Correo</dt>
                      <dd>{refugio.correo}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">Teléfono</dt>
                      <dd>{refugio.telefono}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">Fecha de registro</dt>
                      <dd>
                        Registrado el {formatearFecha(refugio.creadoEn)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 border-t border-[#e6eee9] pt-5">
                    <button
                      type="button"
                      disabled={actualizando}
                      onClick={() => {
                        void manejarCambio(refugio.id, !refugio.activo);
                      }}
                      className={
                        refugio.activo
                          ? "inline-flex w-full items-center justify-center rounded-full border border-[#d9a79f] bg-white px-5 py-2.5 text-sm font-bold text-[#8a3328] transition hover:bg-[#fff7f5] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                          : "inline-flex w-full items-center justify-center rounded-full bg-primario px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      }
                    >
                      {actualizando
                        ? "Actualizando..."
                        : refugio.activo
                          ? "Desactivar refugio"
                          : "Activar refugio"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
