import {Controller, Get, Body, ForbiddenException, Post, Req, UseGuards} from '@nestjs/common';
import { AnimalesService } from "./animales.service.js";
import { CrearAnimalDto } from "./dto/crear-animal.dto.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import type { RequestConUsuario } from "../auth/jwt-auth.guard.js";

@Controller("api/panel/animales")
@UseGuards(JwtAuthGuard)
export class PanelAnimalesController {
    constructor(private readonly animalesService: AnimalesService) {}

    @Get()
    listar(@Req() req: RequestConUsuario) {
        const refugioId = req.usuario!.refugioId;

        if (refugioId === null) {
            throw new ForbiddenException(
                "Solo un refugio puede consultar sus animales",
            );
        }

        return this.animalesService.listarPorRefugio(refugioId);
    }

    @Post()
    crear(@Body() dto: CrearAnimalDto, @Req() req: RequestConUsuario) {
        const refugioId = req.usuario!.refugioId;

        if (refugioId === null) {
            throw new ForbiddenException("Solo un refugio puede crear animales");
        }

        return this.animalesService.crear(refugioId, dto);
    }
}