import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {Solicitud} from './entities/solicitud.entity.js';
import {SolicitudesService} from './solicitudes.service.js';
import {SolicitudesController} from './solicitudes.controller.js';
import {AnimalesModule} from '../animales/animales.module.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([Solicitud]),
        AnimalesModule
    ],
    providers: [SolicitudesService],
    controllers: [SolicitudesController]
})






export class SolicitudesModule{

}