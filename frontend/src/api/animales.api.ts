import type { Animal } from "../tipos";
import { solicitar } from "./http";

export function listarAnimales(): Promise<Animal[]> {
  return solicitar<Animal[]>("/animales");
}

export function obtenerAnimal(id: number): Promise<Animal> {
  return solicitar<Animal>(`/animales/${id}`);
}
