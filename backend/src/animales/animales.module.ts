import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { Animal } from "./entities/animal.entity.js";
import { AnimalesService } from "./animales.service.js";
import { AnimalesController } from "./animales.controller.js";
import { PanelAnimalesController } from "./panel-animales.controller.js";

@Module({
    imports: [
        TypeOrmModule.forFeature([Animal]),
        AuthModule,
    ],
    providers: [AnimalesService],
    controllers: [AnimalesController, PanelAnimalesController],
    exports: [AnimalesService],
})
export class AnimalesModule {}