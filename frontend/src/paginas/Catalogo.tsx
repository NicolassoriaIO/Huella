import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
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
  const [animales, setAnimales] = useState<Animal[]>([]);
  const [refugios, setRefugios] = useState<Refugio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroEspecie>("TODAS");
  const [recarga, setRecarga] = useState(0);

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
      <section className="rounded-3xl bg-superficie px-6 py-10 sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-primario">
          Refugios de Santa Cruz de la Sierra
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight text-primario sm:text-4xl">
          Encuentra a tu próximo compañero
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-secundario">
          Conoce a los animales que están disponibles para adopción responsable
          en los refugios de la ciudad.
        </p>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-texto">Animales disponibles</h2>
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
          className="flex rounded-xl border border-primario/15 bg-white p-1 text-sm font-semibold"
          role="group"
          aria-label="Filtrar por especie"
        >
          {opcionesFiltro.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setFiltro(opcion.valor)}
              className={`rounded-lg px-3 py-2 transition ${
                filtro === opcion.valor
                  ? "bg-primario text-white"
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
        <div className="rounded-2xl border border-dashed border-primario/20 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-texto">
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
              className="group overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <ImagenAnimal
                  fotoUrl={animal.fotoUrl}
                  nombre={animal.nombre}
                  className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute left-3 top-3">
                  <EtiquetaEstado estado={animal.estado} />
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-texto">
                      {animal.nombre}
                    </h3>
                    <p className="mt-0.5 text-sm text-secundario">
                      {capitalizar(animal.especie)}
                      {animal.raza !== null && animal.raza !== ""
                        ? ` · ${animal.raza}`
                        : ""}
                    </p>
                  </div>
                  <span
                    className="text-lg text-primario transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </div>

                <p className="mt-3 text-xs text-secundario">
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
