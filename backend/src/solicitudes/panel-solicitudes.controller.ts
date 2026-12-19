import {Body, Controller, Get, ForbiddenException, Param, ParseIntPipe, Patch, Req, UseGuards} from '@nestjs/common';
import {SolicitudesService} from './solicitudes.service.js';
import {JwtAuthGuard} from '../auth/jwt-auth.guard.js';
import type {RequestConUsuario} from '../auth/jwt-auth.guard.js';
import { CambiarEstadoSolicitudDto } from './dto/cambiar-estado.dto.js';

@Controller("api/panel/solicitudes")
@UseGuards(JwtAuthGuard)
export class PanelSolicitudesController {
    constructor(private readonly solicitudesService: SolicitudesService) {}

    @Get()
    listar(@Req() req: RequestConUsuario) {
        const refugioId = req.usuario!.refugioId;

        if (refugioId === null) {
            throw new ForbiddenException("Solo un refugio puede consultar solicitudes");
        }

        return this.solicitudesService.listarPorRefugio(refugioId);
    }

    @Patch(":id/estado")
    cambiarEstado(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: CambiarEstadoSolicitudDto,
        @Req() req: RequestConUsuario,
    ) {
        const refugioId = req.usuario!.refugioId;

        if (refugioId === null) {
            throw new ForbiddenException("Solo un refugio puede cambiar solicitudes");
        }

        return this.solicitudesService.cambiarEstado(id, dto, refugioId);
    }
}