import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Refugio } from "./entities/refugio.entity.js";

@Injectable()
export class RefugiosService {
    constructor(
        @InjectRepository(Refugio)
        private readonly refugiosRepository: Repository<Refugio>,
    ) {}

    listarActivos(): Promise<Refugio[]> {
        return this.refugiosRepository.find({
            where: { activo: true },
        });
    }

    listarTodos(): Promise<Refugio[]> {
        return this.refugiosRepository.find({
            order: { nombre: "ASC" },
        });
    }

    async cambiarActivo(id: number, activo: boolean): Promise<Refugio> {
        const refugio = await this.refugiosRepository.findOne({
            where: { id },
        });

        if (refugio === null) {
            throw new NotFoundException("Refugio no encontrado");
        }

        refugio.activo = activo;
        return this.refugiosRepository.save(refugio);
    }
}
