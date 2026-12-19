import {
    BadRequestException,
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Solicitud } from "./entities/solicitud.entity.js";
import { AnimalesService } from "../animales/animales.service.js";
import { CrearSolicitudDto } from "./dto/crear-solicitud.dto.js";
import { CambiarEstadoSolicitudDto } from "./dto/cambiar-estado.dto.js";

@Injectable()
export class SolicitudesService {
    constructor(
        @InjectRepository(Solicitud)
        private readonly solicitudesRepository: Repository<Solicitud>,
        private readonly animalesService: AnimalesService,
    ) {}

    async crear(datos: CrearSolicitudDto): Promise<Solicitud> {
        try {
            await this.animalesService.buscarDisponiblePorId(datos.animalId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw new BadRequestException(
                    "El animal no está disponible para recibir solicitudes",
                );
            }
            throw error;
        }

        const existente = await this.solicitudesRepository.findOne({
            where: {
                animalId: datos.animalId,
                correo: datos.correo,
            },
        });

        if (existente !== null) {
            throw new ConflictException(
                "Ya existe una solicitud para este animal con el mismo correo",
            );
        }

        const solicitud = this.solicitudesRepository.create({
            animalId: datos.animalId,
            nombre: datos.nombre,
            telefono: datos.telefono,
            correo: datos.correo,
            zona: datos.zona,
            motivacion: datos.motivacion,
            estado: "PENDIENTE",
        });

        return this.solicitudesRepository.save(solicitud);
    }

    listarPorRefugio(refugioId: number): Promise<Solicitud[]> {
        return this.solicitudesRepository.find({
            where: {
                animal: {
                    refugioId,
                },
            },
            relations: {
                animal: true,
            },
            order: {
                creadoEn: "DESC",
            },
        });
    }

    async cambiarEstado(
        id: number,
        datos: CambiarEstadoSolicitudDto,
        refugioId: number,
    ): Promise<Solicitud> {
        const solicitud = await this.solicitudesRepository.findOne({
            where: { id },
            relations: { animal: true },
        });

        if (solicitud === null) {
            throw new NotFoundException("No se encontró la solicitud");
        }

        if (solicitud.animal.refugioId !== refugioId) {
            throw new ForbiddenException("La solicitud pertenece a otro refugio");
        }

        if (solicitud.estado !== "PENDIENTE") {
            throw new BadRequestException("La solicitud ya fue procesada");
        }

        if (datos.estado === "APROBADA") {
            try {
                await this.animalesService.buscarDisponiblePorId(solicitud.animalId);
            } catch (error) {
                if (error instanceof NotFoundException) {
                    throw new BadRequestException(
                        "El animal ya no está disponible para adopción",
                    );
                }
                throw error;
            }

            const aprobada = await this.solicitudesRepository.findOne({
                where: {
                    animalId: solicitud.animalId,
                    estado: "APROBADA",
                },
            });

            if (aprobada !== null) {
                throw new BadRequestException(
                    "Ya existe una solicitud aprobada para este animal",
                );
            }
        }

        solicitud.estado = datos.estado;
        if (datos.notaInterna !== undefined) {
            solicitud.notaInterna = datos.notaInterna;
        }

        return this.solicitudesRepository.save(solicitud);
    }
}