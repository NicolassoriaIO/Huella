import {
    ConflictException,
    Injectable,
    NotFoundException,
} from "@nestjs/common";
import {
    InjectDataSource,
    InjectRepository,
} from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import type { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import { Refugio } from "./entities/refugio.entity.js";
import { Usuario } from "../usuarios/entities/usuario.entity.js";
import { RegistrarRefugioDto } from "./dto/registrar-refugio.dto.js";

@Injectable()
export class RefugiosService {
    constructor(
        @InjectRepository(Refugio)
        private readonly refugiosRepository: Repository<Refugio>,
        @InjectRepository(Usuario)
        private readonly usuariosRepository: Repository<Usuario>,
        @InjectDataSource()
        private readonly dataSource: DataSource,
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

    async registrar(datos: RegistrarRefugioDto): Promise<Refugio> {
        const correoExistente = await this.usuariosRepository.findOne({
            where: { correo: datos.correoAcceso },
        });

        if (correoExistente !== null) {
            throw new ConflictException(
                "Ya existe una cuenta con ese correo de acceso",
            );
        }

        const passwordHash = await bcrypt.hash(datos.password, 10);

        return this.dataSource.transaction(async (manager) => {
            const refugio = manager.create(Refugio, {
                nombre: datos.nombre,
                ciudad: datos.ciudad,
                correo: datos.correoContacto,
                telefono: datos.telefono,
                descripcion: datos.descripcion ?? null,
                activo: false,
            });

            await manager.save(refugio);

            const usuario = manager.create(Usuario, {
                correo: datos.correoAcceso,
                passwordHash,
                rol: "REFUGIO",
                refugioId: refugio.id,
                activo: false,
            });

            await manager.save(usuario);

            return refugio;
        });
    }

    async cambiarActivo(id: number, activo: boolean): Promise<Refugio> {
        return this.dataSource.transaction(async (manager) => {
            const refugio = await manager.findOne(Refugio, {
                where: { id },
            });

            if (refugio === null) {
                throw new NotFoundException("Refugio no encontrado");
            }

            refugio.activo = activo;
            await manager.save(refugio);

            await manager.update(
                Usuario,
                { rol: "REFUGIO", refugioId: id },
                { activo },
            );

            return refugio;
        });
    }
}
