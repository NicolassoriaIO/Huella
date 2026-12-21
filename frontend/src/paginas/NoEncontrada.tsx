import { Link } from "react-router";

export function NoEncontrada() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-black/5 bg-white p-8 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-primario">
        Página no encontrada
      </p>
      <h1 className="mt-3 text-2xl font-bold text-texto">
        No pudimos encontrar lo que buscabas
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-secundario">
        Puede que la dirección esté mal escrita o que la página ya no exista.
      </p>
      <Link
        to="/catalogo"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-primario px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primario-oscuro"
      >
        Volver al catálogo
      </Link>
    </div>
  );
}
