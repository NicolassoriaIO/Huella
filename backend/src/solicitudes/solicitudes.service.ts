import {BadRequestException, Injectable, ConflictException, NotFoundException} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {Solicitud} from "./entities/solicitud.entity.js";
import { AnimalesService } from "../animales/animales.service.js";
import { CrearSolicitudDto } from "./dto/crear-solicitud.dto.js";
import type { Repository } from "typeorm";

@Injectable()
export class SolicitudesService{
    constructor(
        @InjectRepository(Solicitud)
        private readonly solicitudesRepository: Repository<Solicitud>,
        private readonly animalesService : AnimalesService,
    ){}
    async crear(datos: CrearSolicitudDto) : Promise<Solicitud>{
        try {
        await this.animalesService.buscarDisponiblePorId(datos.animalId);
        } catch (error) {
            if(error instanceof NotFoundException){
                throw new  BadRequestException("El animal no está disponible para recibir solicitudes");
            }
            throw error;
        }
        const existente = await this.solicitudesRepository.findOne({
            where:{
                animalId: datos.animalId,
                correo: datos.correo,
            },
        });
        if(existente !== null){
            throw new ConflictException("Ya existe una solicitud para este animal con el mismo correo");
        }
        const solicitud = this.solicitudesRepository.create({
            animalId: datos.animalId,
            nombre: datos.nombre,
            telefono: datos.telefono,
            correo: datos.correo,
            zona: datos.zona,
            motivacion: datos.motivacion,
            estado: 'PENDIENTE',
        });
        return this.solicitudesRepository.save(solicitud);
    }
}