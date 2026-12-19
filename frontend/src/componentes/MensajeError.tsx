interface Props {
  mensaje: string;
  onReintentar?: () => void;
}

export function MensajeError({ mensaje, onReintentar }: Props) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#e7c9c4] bg-[#fff7f5] px-4 py-3 text-sm text-[#8a3328]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>{mensaje}</span>
        {onReintentar !== undefined && (
          <button
            type="button"
            onClick={onReintentar}
            className="rounded-lg border border-[#d9a79f] bg-white px-3 py-1.5 text-xs font-semibold text-[#8a3328] transition hover:bg-[#fbebe8]"
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
