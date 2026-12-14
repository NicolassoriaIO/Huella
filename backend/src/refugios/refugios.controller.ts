import { Controller,Get } from "@nestjs/common";
import { RefugiosService } from "./refugios.service.js";

@Controller('api/refugios')
export class RefugiosController{
constructor(private readonly refugiosService: RefugiosService){}
@Get()
listar(){
   return this.refugiosService.listarActivos();
}

}