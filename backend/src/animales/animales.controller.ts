import { Controller, Get, Param, ParseIntPipe } from "@nestjs/common";
import { AnimalesService } from "./animales.service.js";

@Controller('api/animales')
export class AnimalesController{
    constructor(
        private readonly animalesService: AnimalesService
    ){}
    @Get()
    listar(){
    return this.animalesService.listarDisponibles();
    }
    @Get( ':id')
    detalle(@Param('id', ParseIntPipe) id: number){
        {
            return this.animalesService.buscarDisponiblePorId(id);
        }
    }
    
}