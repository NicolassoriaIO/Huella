import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AnimalesModule } from "../animales/animales.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { Solicitud } from "./entities/solicitud.entity.js";
import { PanelSolicitudesController } from "./panel-solicitudes.controller.js";
import { SolicitudesController } from "./solicitudes.controller.js";
import { SolicitudesService } from "./solicitudes.service.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([Solicitud]),
        AnimalesModule,
        AuthModule,
    ],
    providers: [SolicitudesService],
    controllers: [SolicitudesController, PanelSolicitudesController],
})
export class SolicitudesModule {}