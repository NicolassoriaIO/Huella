export function formatearFecha(fecha: string): string {
  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(valor);
}

export function capitalizar(texto: string): string {
  if (texto === "") {
    return "";
  }

  return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
}
