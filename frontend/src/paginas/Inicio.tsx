import { Link } from "react-router";
import { useSesion } from "../contexto/sesion";

const pasos = [
  {
    icono: "🔎",
    titulo: "Conocé a los animales",
    texto:
      "Explorá el catálogo y descubrí quiénes están disponibles en los refugios de Santa Cruz.",
  },
  {
    icono: "📝",
    titulo: "Contá tu historia",
    texto:
      "Completá tus datos y tu motivación para adoptar desde la ficha del animal que elijas.",
  },
  {
    icono: "🏡",
    titulo: "Coordiná con el refugio",
    texto:
      "El refugio revisará tu solicitud y se pondrá en contacto para continuar el proceso.",
  },
];

const beneficios = [
  {
    titulo: "Refugios de la ciudad",
    texto:
      "Los animales publicados pertenecen a refugios de Santa Cruz de la Sierra.",
  },
  {
    titulo: "Solicitud sencilla",
    texto:
      "Enviá tu pedido de adopción en línea y seguí el estado desde el refugio.",
  },
  {
    titulo: "Panel para refugios",
    texto:
      "Cada refugio gestiona sus animales y revisa las solicitudes que recibe.",
  },
  {
    titulo: "Adopción responsable",
    texto:
      "Huella no vende animales: busca generar conexiones responsables y duraderas.",
  },
];

export function Inicio() {
  const { usuario } = useSesion();

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-[2.5rem] bg-primario text-white shadow-sm">
        <span
          className="pointer-events-none absolute -right-4 top-8 rotate-12 text-[9rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>
        <span
          className="pointer-events-none absolute -bottom-10 left-1/3 -rotate-12 text-[8rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>

        <div className="relative grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-14 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-bold ring-1 ring-white/25">
              <span aria-hidden="true">📍</span> Hecho en Santa Cruz de la
              Sierra
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl">
              Cada huella merece un hogar
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Conectamos a los refugios de la ciudad con personas que quieren
              abrirle la puerta a un nuevo integrante de la familia.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/catalogo"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-primario shadow-sm transition hover:bg-superficie"
              >
                Conocer animales
              </Link>

              {usuario !== null ? (
                <Link
                  to="/panel/animales"
                  className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Ir a mi panel
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Soy un refugio
                </Link>
              )}
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-white/75">
              <span>✓ Refugios locales</span>
              <span>✓ Solicitud en línea</span>
              <span>✓ Adopción responsable</span>
            </div>
          </div>

          <div className="relative mx-auto h-[390px] w-full max-w-md" aria-hidden="true">
            <div className="absolute right-0 top-2 w-[16rem] rotate-2 rounded-[2rem] bg-white p-4 text-texto shadow-2xl sm:w-[17rem]">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-superficie px-2.5 py-1 text-[10px] font-bold text-primario">
                  DISPONIBLE
                </span>
                <img src="/logo-huella.svg" alt="" className="h-7 w-7" />
              </div>
              <div className="mt-3 flex h-36 items-center justify-center rounded-2xl bg-superficie text-6xl">
                🐾
              </div>
              <div className="mt-3">
                <p className="text-lg font-extrabold">Luna</p>
                <p className="text-xs text-secundario">Gato · Refugio Amanecer</p>
              </div>
              <div className="mt-3 rounded-full bg-primario px-3 py-2 text-center text-xs font-bold text-white">
                Quiero adoptar
              </div>
            </div>

            <div className="absolute bottom-3 left-0 w-48 -rotate-3 rounded-3xl bg-fondo p-4 text-texto shadow-xl">
              <p className="text-[10px] font-bold uppercase tracking-wide text-primario">
                Solicitud recibida
              </p>
              <p className="mt-1 text-sm font-extrabold">Una nueva familia</p>
              <p className="mt-1 text-xs leading-relaxed text-secundario">
                Está pendiente de revisión por el refugio.
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primario" />
                <span className="h-2.5 w-2.5 rounded-full bg-superficie" />
                <span className="h-2.5 w-2.5 rounded-full bg-superficie" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-proceso">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primario">
              Cómo funciona
            </p>
            <h2
              id="titulo-proceso"
              className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-texto sm:text-4xl"
            >
              Adoptar es más simple de lo que parece
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-secundario">
            Tres momentos claros entre vos y el refugio, sin vueltas ni
            trámites innecesarios.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {pasos.map((paso) => (
            <article
              key={paso.titulo}
              className="group rounded-[2rem] border border-black/5 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-superficie text-2xl transition group-hover:scale-105"
                  aria-hidden="true"
                >
                  {paso.icono}
                </span>
                <span className="text-sm font-extrabold text-primario/25">
                  0{pasos.indexOf(paso) + 1}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-texto">
                {paso.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secundario">
                {paso.texto}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-8 rounded-[2.5rem] bg-superficie px-6 py-10 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-14 lg:py-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primario">
            Pensada para todos
          </p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-texto sm:text-4xl">
            Una adopción con menos dudas y más encuentros
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-secundario sm:text-base">
            Huella reúne en un solo lugar la información de los animales y las
            solicitudes que recibe cada refugio.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {beneficios.map((beneficio) => (
            <article
              key={beneficio.titulo}
              className="rounded-3xl bg-white/90 p-6 shadow-sm"
            >
              <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-superficie text-sm font-extrabold text-primario">
                ✓
              </span>
              <h3 className="text-base font-extrabold text-primario">
                {beneficio.titulo}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secundario">
                {beneficio.texto}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[2.5rem] bg-primario px-6 py-12 text-center text-white shadow-sm sm:px-10">
        <span
          className="pointer-events-none absolute -bottom-8 -right-4 rotate-12 text-[7rem] opacity-10"
          aria-hidden="true"
        >
          🐾
        </span>
        <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          Dale un lugar a quien está esperando una familia
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          Recorré el catálogo y conocé a los animales que hoy buscan un hogar en
          Santa Cruz.
        </p>
        <Link
          to="/catalogo"
          className="relative mt-7 inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primario shadow-sm transition hover:bg-superficie"
        >
          Explorar el catálogo
        </Link>
      </section>
    </div>
  );
}
