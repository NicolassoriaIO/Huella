import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Animal } from "./entities/animal.entity.js";
import { AnimalesService } from "./animales.service.js";
import { AnimalesController } from "./animales.controller.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([Animal])
    ],
    providers: [AnimalesService],
    controllers:[AnimalesController],
    exports: [AnimalesService],
})

export class AnimalesModule{

}