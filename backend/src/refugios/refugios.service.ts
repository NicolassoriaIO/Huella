import { Injectable} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { Refugio } from "./entities/refugio.entity.js";


@Injectable()
export class RefugiosService{
constructor(
    @InjectRepository(Refugio)
    private readonly refugiosRepository: Repository<Refugio>,
){}

listarActivos(): Promise<Refugio[]>{
    return this.refugiosRepository.find({
        where: {activo: true},
    });
}
}