import {Controller, Post, Body} from '@nestjs/common';
import {SolicitudesService} from './solicitudes.service.js';
import {CrearSolicitudDto} from './dto/crear-solicitud.dto.js';

@Controller('api/solicitudes')
export class SolicitudesController{
    constructor(
        private readonly solicitudesService: SolicitudesService
    ){}

    @Post()
    crearSolicitudDto(@Body() dto: CrearSolicitudDto){
        return this.solicitudesService.crear(dto);
    }
}
