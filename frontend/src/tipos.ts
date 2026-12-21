export type Especie = "PERRO" | "GATO";
export type EstadoAnimal = "EN_RECUPERACION" | "DISPONIBLE" | "ADOPTADO";
export type EstadoSolicitud = "PENDIENTE" | "APROBADA" | "RECHAZADA";
export type Rol = "ADMIN" | "REFUGIO";

export interface Refugio {
  id: number;
  nombre: string;
  ciudad: string;
  correo: string;
  telefono: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface Animal {
  id: number;
  refugioId: number;
  nombre: string;
  especie: Especie;
  raza: string | null;
  descripcion: string | null;
  estado: EstadoAnimal;
  fotoUrl: string | null;
  publicado: boolean;
  creadoEn: string;
}

export interface Solicitud {
  id: number;
  animalId: number;
  nombre: string;
  telefono: string;
  correo: string;
  zona: string;
  motivacion: string;
  estado: EstadoSolicitud;
  notaInterna: string | null;
  creadoEn: string;
  animal?: Animal;
}

export interface Usuario {
  id: number;
  correo: string;
  rol: Rol;
  refugioId: number | null;
}

export interface Credenciales {
  correo: string;
  password: string;
}

export interface RegistroRefugioDatos {
  nombre: string;
  ciudad: string;
  telefono: string;
  correoContacto: string;
  descripcion?: string;
  correoAcceso: string;
  password: string;
}

export interface CrearSolicitudDatos {
  animalId: number;
  nombre: string;
  telefono: string;
  correo: string;
  zona: string;
  motivacion: string;
}

export interface CrearAnimalDatos {
  nombre: string;
  especie: Especie;
  raza?: string;
  descripcion?: string;
  fotoUrl?: string;
}

export interface CambiarEstadoDatos {
  estado: "APROBADA" | "RECHAZADA";
  notaInterna?: string;
}
