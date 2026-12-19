interface Props {
  mensaje?: string;
}

export function EstadoCarga({ mensaje = "Cargando..." }: Props) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-secundario">
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-superficie border-t-primario"
        aria-hidden="true"
      />
      <p>{mensaje}</p>
    </div>
  );
}
