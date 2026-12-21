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
        to="/catalogo"
        className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-primario shadow-sm transition hover:bg-superficie"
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
        <article className="grid gap-8 overflow-hidden rounded-[2.5rem] border border-black/5 bg-white p-5 shadow-sm md:grid-cols-2 md:p-10">
          <ImagenAnimal
            fotoUrl={animal.fotoUrl}
            nombre={animal.nombre}
            className="h-80 w-full rounded-[2rem] md:h-full md:min-h-[400px]"
          />

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <EtiquetaEstado estado={animal.estado} />
              <span className="rounded-full bg-superficie px-3 py-1 text-xs font-bold text-primario">
                {capitalizar(animal.especie)}
                {animal.raza !== null && animal.raza !== ""
                  ? ` · ${animal.raza}`
                  : ""}
              </span>
            </div>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight text-texto sm:text-5xl">
              {animal.nombre}
            </h1>

            <div className="mt-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-primario">
                Sobre {animal.nombre}
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-secundario sm:text-base">
                {animal.descripcion !== null && animal.descripcion !== ""
                  ? animal.descripcion
                  : "Este animal todavía no tiene una descripción disponible."}
              </p>
            </div>

            <div className="mt-7 rounded-3xl bg-superficie/70 p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-primario">
                Refugio
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-texto">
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
                className="inline-flex w-full items-center justify-center rounded-full bg-primario px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-primario-oscuro sm:w-auto"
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
