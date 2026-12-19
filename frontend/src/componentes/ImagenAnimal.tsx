import { useState } from "react";

interface Props {
  fotoUrl: string | null;
  nombre: string;
  className?: string;
}

export function ImagenAnimal({ fotoUrl, nombre, className = "" }: Props) {
  const [urlFallida, setUrlFallida] = useState<string | null>(null);
  const mostrarPlaceholder =
    fotoUrl === null || fotoUrl.trim() === "" || urlFallida === fotoUrl;

  if (mostrarPlaceholder) {
    return (
      <div
        className={`flex items-center justify-center bg-superficie text-primario ${className}`}
        role="img"
        aria-label={`Sin foto de ${nombre}`}
      >
        <span className="text-4xl opacity-60" aria-hidden="true">
          🐾
        </span>
      </div>
    );
  }

  return (
    <img
      src={fotoUrl}
      alt={`Foto de ${nombre}`}
      onError={() => setUrlFallida(fotoUrl)}
      className={`object-cover ${className}`}
    />
  );
}
