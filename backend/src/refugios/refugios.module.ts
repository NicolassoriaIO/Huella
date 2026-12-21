import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { Usuario } from "../usuarios/entities/usuario.entity.js";
import { AdminRefugiosController } from "./admin-refugios.controller.js";
import { Refugio } from "./entities/refugio.entity.js";
import { RefugiosController } from "./refugios.controller.js";
import { RefugiosService } from "./refugios.service.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([Refugio, Usuario]),
        AuthModule,
    ],
    providers: [RefugiosService],
    controllers: [RefugiosController, AdminRefugiosController],
})
export class RefugiosModule {}
