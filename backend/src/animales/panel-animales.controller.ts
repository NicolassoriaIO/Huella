import {
    Body,
    Controller,
    ForbiddenException,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
    UseGuards,
} from "@nestjs/common";
import { AnimalesService } from "./animales.service.js";
import { CambiarEstadoAnimalDto } from "./dto/cambiar-estado-animal.dto.js";
import { CambiarPublicacionDto } from "./dto/cambiar-publicacion.dto.js";
import { CrearAnimalDto } from "./dto/crear-animal.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { RequestConUsuario } from "../auth/jwt-auth.guard.js";

@Controller("api/panel/animales")
@UseGuards(JwtAuthGuard)
export class PanelAnimalesController {
    constructor(private readonly animalesService: AnimalesService) {}

    @Get()
    listar(@Req() req: RequestConUsuario) {
        const refugioId = this.obtenerRefugioId(req);
        return this.animalesService.listarPorRefugio(refugioId);
    }

    @Post()
    crear(@Body() dto: CrearAnimalDto, @Req() req: RequestConUsuario) {
        const refugioId = this.obtenerRefugioId(req);
        return this.animalesService.crear(refugioId, dto);
    }

    @Patch(":id/estado")
    cambiarEstado(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: CambiarEstadoAnimalDto,
        @Req() req: RequestConUsuario,
    ) {
        const refugioId = this.obtenerRefugioId(req);
        return this.animalesService.cambiarEstado(id, refugioId, dto);
    }

    @Patch(":id/publicacion")
    cambiarPublicacion(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: CambiarPublicacionDto,
        @Req() req: RequestConUsuario,
    ) {
        const refugioId = this.obtenerRefugioId(req);
        return this.animalesService.cambiarPublicacion(id, refugioId, dto);
    }

    private obtenerRefugioId(req: RequestConUsuario): number {
        const refugioId = req.usuario!.refugioId;

        if (refugioId === null) {
            throw new ForbiddenException(
                "Solo un refugio puede gestionar sus animales",
            );
        }

        return refugioId;
    }
}
