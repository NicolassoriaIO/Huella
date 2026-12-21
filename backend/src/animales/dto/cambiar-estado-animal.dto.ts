import { IsIn } from "class-validator";

export class CambiarEstadoAnimalDto {
    @IsIn(["EN_RECUPERACION", "DISPONIBLE"])
    estado!: "EN_RECUPERACION" | "DISPONIBLE";
}
