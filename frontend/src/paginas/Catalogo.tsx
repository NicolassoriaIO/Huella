import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { listarAnimales } from "../api/animales.api";
import { listarRefugios } from "../api/refugios.api";
import { EstadoCarga } from "../componentes/EstadoCarga";
import { EtiquetaEstado } from "../componentes/EtiquetaEstado";
import { ImagenAnimal } from "../componentes/ImagenAnimal";
import { MensajeError } from "../componentes/MensajeError";
import type { Animal, Especie, Refugio } from "../tipos";
import { capitalizar } from "../utilidades/formato";

type FiltroEspecie = "TODAS" | Especie;

const opcionesFiltro: { valor: FiltroEspecie; etiqueta: string }[] = [
  { valor: "TODAS", etiqueta: "Todos" },
  { valor: "PERRO", etiqueta: "Perros" },
  { valor: "GATO", etiqueta: "Gatos" },
];

export function Catalogo() {
  const [parametros, setParametros] = useSearchParams();
  const especieParam = parametros.get("especie");
  const filtro: FiltroEspecie =
    especieParam === "PERRO" || especieParam === "GATO"
      ? especieParam
      : "TODAS";

  const [animales, setAnimales] = useState<Animal[]>([]);
  const [refugios, setRefugios] = useState<Refugio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  function cambiarFiltro(valor: FiltroEspecie) {
    if (valor === "TODAS") {
      setParametros({});
    } else {
      setParametros({ especie: valor });
    }
  }

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError(null);

      try {
        const [listaAnimales, listaRefugios] = await Promise.all([
          listarAnimales(),
          listarRefugios(),
        ]);

        if (activo) {
          setAnimales(listaAnimales);
          setRefugios(listaRefugios);
        }
      } catch (errorCapturado) {
        if (activo) {
          setError(
            errorCapturado instanceof Error
              ? errorCapturado.message
              : "No se pudo cargar el catálogo.",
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

  const refugiosPorId = useMemo(
    () => new Map(refugios.map((refugio) => [refugio.id, refugio])),
    [refugios],
  );

  const animalesFiltrados = useMemo(
    () =>
      filtro === "TODAS"
        ? animales
        : animales.filter((animal) => animal.especie === filtro),
    [animales, filtro],
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-primario px-6 py-10 text-white shadow-sm sm:px-12 sm:py-12">
        <span
          className="pointer-events-none absolute -right-6 -top-8 rotate-12 text-[8rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold ring-1 ring-white/20">
            🐾 Refugios de Santa Cruz de la Sierra
          </span>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            Encuentra a tu próximo compañero
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Conocé a los animales que están disponibles para adopción
            responsable en los refugios de la ciudad.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primario">
            Catálogo
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-texto">
            Animales disponibles
          </h2>
          <p className="mt-1 text-sm text-secundario">
            {cargando
              ? "Buscando animales..."
              : `${animalesFiltrados.length} ${
                  animalesFiltrados.length === 1
                    ? "animal encontrado"
                    : "animales encontrados"
                }`}
          </p>
        </div>

        <div
          className="flex rounded-full border border-primario/10 bg-white p-1.5 text-sm font-bold shadow-sm"
          role="group"
          aria-label="Filtrar por especie"
        >
          {opcionesFiltro.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => cambiarFiltro(opcion.valor)}
              className={`rounded-full px-4 py-2 transition ${
                filtro === opcion.valor
                  ? "bg-primario text-white shadow-sm"
                  : "text-secundario hover:bg-superficie hover:text-primario"
              }`}
            >
              {opcion.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {cargando ? (
        <EstadoCarga mensaje="Cargando animales..." />
      ) : error !== null ? (
        <MensajeError
          mensaje={error}
          onReintentar={() => setRecarga((valor) => valor + 1)}
        />
      ) : animalesFiltrados.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-primario/20 bg-white p-10 text-center shadow-sm">
          <p className="text-2xl" aria-hidden="true">
            🐾
          </p>
          <p className="mt-2 text-lg font-extrabold text-texto">
            No hay animales para mostrar
          </p>
          <p className="mt-2 text-sm text-secundario">
            Probá con otro filtro o volvé a intentarlo más tarde.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {animalesFiltrados.map((animal) => (
            <Link
              key={animal.id}
              to={`/animales/${animal.id}`}
              className="group overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <ImagenAnimal
                  fotoUrl={animal.fotoUrl}
                  nombre={animal.nombre}
                  className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute left-4 top-4">
                  <EtiquetaEstado estado={animal.estado} />
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-extrabold text-texto">
                      {animal.nombre}
                    </h3>
                    <p className="mt-1 text-sm text-secundario">
                      {capitalizar(animal.especie)}
                      {animal.raza !== null && animal.raza !== ""
                        ? ` · ${animal.raza}`
                        : ""}
                    </p>
                  </div>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-superficie text-primario transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium text-secundario">
                  {refugiosPorId.get(animal.refugioId)?.nombre ??
                    `Refugio #${animal.refugioId}`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
