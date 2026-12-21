import { Body, Controller, Get, Post } from "@nestjs/common";
import { RegistrarRefugioDto } from "./dto/registrar-refugio.dto.js";
import { RefugiosService } from "./refugios.service.js";

@Controller("api/refugios")
export class RefugiosController {
    constructor(private readonly refugiosService: RefugiosService) {}

    @Get()
    listar() {
        return this.refugiosService.listarActivos();
    }

    @Post("registro")
    registrar(@Body() dto: RegistrarRefugioDto) {
        return this.refugiosService.registrar(dto);
    }
}
