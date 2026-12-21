import type {
  Animal,
  CambiarEstadoDatos,
  CrearAnimalDatos,
  Solicitud,
} from "../tipos";
import { solicitar } from "./http";

export function listarAnimalesPanel(): Promise<Animal[]> {
  return solicitar<Animal[]>("/panel/animales");
}

export function crearAnimal(datos: CrearAnimalDatos): Promise<Animal> {
  return solicitar<Animal>("/panel/animales", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function cambiarEstadoAnimal(
  id: number,
  estado: "EN_RECUPERACION" | "DISPONIBLE",
): Promise<Animal> {
  return solicitar<Animal>(`/panel/animales/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify({ estado }),
  });
}

export function cambiarPublicacionAnimal(
  id: number,
  publicado: boolean,
): Promise<Animal> {
  return solicitar<Animal>(`/panel/animales/${id}/publicacion`, {
    method: "PATCH",
    body: JSON.stringify({ publicado }),
  });
}

export function listarSolicitudesPanel(): Promise<Solicitud[]> {
  return solicitar<Solicitud[]>("/panel/solicitudes");
}

export function cambiarEstadoSolicitud(
  id: number,
  datos: CambiarEstadoDatos,
): Promise<Solicitud> {
  return solicitar<Solicitud>(`/panel/solicitudes/${id}/estado`, {
    method: "PATCH",
    body: JSON.stringify(datos),
  });
}
