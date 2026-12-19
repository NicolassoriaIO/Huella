import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { obtenerAnimal } from "../api/animales.api";
import { listarRefugios } from "../api/refugios.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { EtiquetaEstado } from "../componentes/EtiquetaEstado";
import { ImagenAnimal } from "../componentes/ImagenAnimal";
import { MensajeError } from "../componentes/MensajeError";
import type { Animal, Refugio } from "../tipos";
import { capitalizar } from "../utilidades/formato";

export function FichaAnimal() {
  const { id } = useParams();
  const idNumero = Number(id);
  const idValido = Number.isInteger(idNumero) && idNumero > 0;

  const [animal, setAnimal] = useState<Animal | null>(null);
  const [refugio, setRefugio] = useState<Refugio | null>(null);
  const [cargando, setCargando] = useState(idValido);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    if (!idValido) {
      return;
    }

    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const [animalActual, refugios] = await Promise.all([
          obtenerAnimal(idNumero),
          listarRefugios(),
        ]);

        if (activo) {
          setAnimal(animalActual);
          setRefugio(
            refugios.find((item) => item.id === animalActual.refugioId) ?? null,
          );
        }
      } catch (errorCapturado) {
        if (activo) {
          setAnimal(null);
          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudo cargar la ficha del animal.",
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
  }, [idNumero, idValido, recarga]);

  const errorMostrado = idValido ? error : "Animal no encontrado";

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primario transition hover:text-primario-oscuro"
      >
        ← Volver al catálogo
      </Link>

      {cargando ? (
        <EstadoCarga mensaje="Cargando ficha del animal..." />
      ) : errorMostrado !== null || animal === null ? (
        <MensajeError
          mensaje={errorMostrado ?? "Animal no encontrado"}
          onReintentar={
            idValido ? () => setRecarga((valor) => valor + 1) : undefined
          }
        />
      ) : (
        <article className="grid gap-8 overflow-hidden rounded-3xl border border-black/5 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8">
          <ImagenAnimal
            fotoUrl={animal.fotoUrl}
            nombre={animal.nombre}
            className="h-72 w-full rounded-2xl md:h-full md:min-h-[360px]"
          />

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3">
              <EtiquetaEstado estado={animal.estado} />
              <span className="rounded-full bg-fondo px-2.5 py-1 text-xs font-semibold text-secundario">
                {capitalizar(animal.especie)}
                {animal.raza !== null && animal.raza !== ""
                  ? ` · ${animal.raza}`
                  : ""}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight text-texto sm:text-4xl">
              {animal.nombre}
            </h1>

            <div className="mt-5">
              <h2 className="text-sm font-bold text-texto">
                Sobre {animal.nombre}
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-secundario">
                {animal.descripcion !== null && animal.descripcion !== ""
                  ? animal.descripcion
                  : "Este animal todavía no tiene una descripción disponible."}
              </p>
            </div>

            <div className="mt-6 rounded-2xl bg-fondo p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-secundario">
                Refugio
              </p>
              <p className="mt-1 font-semibold text-texto">
                {refugio?.nombre ?? `Refugio #${animal.refugioId}`}
              </p>
              {refugio?.ciudad !== undefined && (
                <p className="mt-0.5 text-sm text-secundario">
                  {refugio.ciudad}
                </p>
              )}
            </div>

            <div className="mt-7">
              <Link
                to={`/animales/${animal.id}/solicitud`}
                className="inline-flex w-full items-center justify-center rounded-xl bg-primario px-5 py-3 text-sm font-semibold text-white transition hover:bg-primario-oscuro sm:w-auto"
              >
                Solicitar adopción
              </Link>
              <p className="mt-3 text-xs leading-relaxed text-secundario">
                El refugio revisará tu solicitud y se pondrá en contacto con
                vos.
              </p>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
