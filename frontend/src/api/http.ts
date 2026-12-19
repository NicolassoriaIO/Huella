export class ErrorApi extends Error {
  readonly estado: number;

  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.name = "ErrorApi";
    this.estado = estado;
  }
}

function extraerMensaje(cuerpo: unknown): string {
  if (typeof cuerpo === "string" && cuerpo.trim() !== "") {
    return cuerpo;
  }

  if (cuerpo !== null && typeof cuerpo === "object" && "message" in cuerpo) {
    const mensaje = (cuerpo as { message?: unknown }).message;

    if (Array.isArray(mensaje)) {
      return mensaje.map(String).join(". ");
    }

    if (typeof mensaje === "string") {
      return mensaje;
    }
  }

  return "Ocurrió un error inesperado. Intentá nuevamente.";
}

export async function solicitar<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const respuesta = await fetch(`/api${ruta}`, {
    credentials: "include",
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      ...(opciones.headers as Record<string, string> | undefined),
    },
  });

  const texto = await respuesta.text();
  let cuerpo: unknown = null;

  if (texto !== "") {
    try {
      cuerpo = JSON.parse(texto);
    } catch {
      cuerpo = texto;
    }
  }

  if (!respuesta.ok) {
    throw new ErrorApi(extraerMensaje(cuerpo), respuesta.status);
  }

  return cuerpo as T;
}
