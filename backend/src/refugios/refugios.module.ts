import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Refugio } from "./entities/refugio.entity.js";
import { RefugiosService } from "./refugios.service.js";
import { RefugiosController } from "./refugios.controller.js";


@Module({
    imports: [
        TypeOrmModule.forFeature([Refugio])
    ],
    providers: [RefugiosService], 
    controllers: [RefugiosController],
})
export class RefugiosModule{

}