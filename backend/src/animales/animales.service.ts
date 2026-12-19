import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Animal } from "./entities/animal.entity.js";
import { CrearAnimalDto } from "./dto/crear-animal.dto.js";

@Injectable()
export class AnimalesService {
    constructor(
        @InjectRepository(Animal)
        private readonly animalesRepository: Repository<Animal>,
    ) {}

    listarDisponibles(): Promise<Animal[]> {
        return this.animalesRepository.find({
            where: {
                publicado: true,
                estado: "DISPONIBLE",
                refugio: { activo: true },
            },
        });
    }

    async buscarDisponiblePorId(id: number): Promise<Animal> {
        const animal = await this.animalesRepository.findOne({
            where: {
                id,
                publicado: true,
                estado: "DISPONIBLE",
                refugio: { activo: true },
            },
        });

        if (animal === null) {
            throw new NotFoundException("Animal no encontrado");
        }

        return animal;
    }

    listarPorRefugio(refugioId: number): Promise<Animal[]> {
        return this.animalesRepository.find({
            where: { refugioId },
            order: { creadoEn: "DESC" },
        });
    }

    crear(refugioId: number, datos: CrearAnimalDto): Promise<Animal> {
        const animal = this.animalesRepository.create({
            refugioId,
            nombre: datos.nombre,
            especie: datos.especie,
            raza: datos.raza ?? null,
            descripcion: datos.descripcion ?? null,
            fotoUrl: datos.fotoUrl ?? null,
            estado: "EN_RECUPERACION",
            publicado: false,
        });

        return this.animalesRepository.save(animal);
    }
}