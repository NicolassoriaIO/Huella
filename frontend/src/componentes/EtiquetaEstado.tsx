interface Props {
  estado: string;
  tipo?: "animal" | "solicitud";
}

const etiquetasAnimal: Record<string, { texto: string; clase: string }> = {
  DISPONIBLE: {
    texto: "Disponible",
    clase: "bg-[#E9F0E7] text-[#285C48]",
  },
  EN_RECUPERACION: {
    texto: "En recuperación",
    clase: "bg-[#FBF1DC] text-[#8A5A14]",
  },
  ADOPTADO: {
    texto: "Adoptado",
    clase: "bg-[#EEF0F2] text-[#4B5563]",
  },
};

const etiquetasSolicitud: Record<string, { texto: string; clase: string }> = {
  PENDIENTE: {
    texto: "Pendiente",
    clase: "bg-[#FBF1DC] text-[#8A5A14]",
  },
  APROBADA: {
    texto: "Aprobada",
    clase: "bg-[#E9F0E7] text-[#285C48]",
  },
  RECHAZADA: {
    texto: "Rechazada",
    clase: "bg-[#FBEAE7] text-[#9B3B2E]",
  },
};

export function EtiquetaEstado({ estado, tipo = "animal" }: Props) {
  const etiquetas = tipo === "animal" ? etiquetasAnimal : etiquetasSolicitud;
  const datos = etiquetas[estado];

  if (datos === undefined) {
    return null;
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${datos.clase}`}
    >
      {datos.texto}
    </span>
  );
}
