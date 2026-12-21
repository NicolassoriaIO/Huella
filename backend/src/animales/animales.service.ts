import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Animal } from "./entities/animal.entity.js";
import { CrearAnimalDto } from "./dto/crear-animal.dto.js";
import { CambiarEstadoAnimalDto } from "./dto/cambiar-estado-animal.dto.js";
import { CambiarPublicacionDto } from "./dto/cambiar-publicacion.dto.js";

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

    async cambiarEstado(
        id: number,
        refugioId: number,
        datos: CambiarEstadoAnimalDto,
    ): Promise<Animal> {
        const animal = await this.buscarPropio(id, refugioId);

        if (animal.estado === "ADOPTADO") {
            throw new BadRequestException(
                "Un animal adoptado no cambia de estado",
            );
        }

        animal.estado = datos.estado;
        return this.animalesRepository.save(animal);
    }

    async cambiarPublicacion(
        id: number,
        refugioId: number,
        datos: CambiarPublicacionDto,
    ): Promise<Animal> {
        const animal = await this.buscarPropio(id, refugioId);

        if (datos.publicado && animal.estado === "ADOPTADO") {
            throw new BadRequestException("Un animal adoptado no se publica");
        }

        animal.publicado = datos.publicado;
        return this.animalesRepository.save(animal);
    }

    private async buscarPropio(id: number, refugioId: number): Promise<Animal> {
        const animal = await this.animalesRepository.findOne({
            where: { id },
        });

        if (animal === null) {
            throw new NotFoundException("No se encontró el animal");
        }

        if (animal.refugioId !== refugioId) {
            throw new ForbiddenException("El animal pertenece a otro refugio");
        }

        return animal;
    }
}
