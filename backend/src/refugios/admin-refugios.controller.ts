import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    UseGuards,
} from "@nestjs/common";
import { AdminGuard } from "../auth/admin.guard.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CambiarActivoDto } from "./dto/cambiar-activo.dto.js";
import { RefugiosService } from "./refugios.service.js";

@Controller("api/admin/refugios")
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminRefugiosController {
    constructor(private readonly refugiosService: RefugiosService) {}

    @Get()
    listar() {
        return this.refugiosService.listarTodos();
    }

    @Patch(":id/activo")
    cambiarActivo(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: CambiarActivoDto,
    ) {
        return this.refugiosService.cambiarActivo(id, dto.activo);
    }
}
