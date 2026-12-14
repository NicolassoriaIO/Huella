import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Animal } from "./entities/animal.entity.js";


@Injectable()
export class AnimalesService{
    constructor(
        @InjectRepository(Animal)
        private readonly animalesRepository: Repository<Animal>,
    ){}

    listarDisponibles(): Promise<Animal[]>{
    return this.animalesRepository.find({
        where: {publicado: true, estado: 'DISPONIBLE', refugio: {activo: true}},
    });
}

    async buscarDisponiblePorId(id: number): Promise<Animal>{
         const animal = await this.animalesRepository.findOne({
            where: {
                id: id,
                publicado: true,
                estado: 'DISPONIBLE',
                refugio:{activo:true}
            },
            
        });
        if (animal === null) {
                throw new NotFoundException('Animal no encontrado');
            }
            return animal;
    } 
}


