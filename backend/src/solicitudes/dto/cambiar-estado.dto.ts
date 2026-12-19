import { Transform } from "class-transformer";
import { IsIn, IsOptional, IsString } from "class-validator";

export class CambiarEstadoSolicitudDto {
    @IsIn(["APROBADA", "RECHAZADA"])
    estado!: "APROBADA" | "RECHAZADA";

    @IsOptional()
    @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
    @IsString()
    notaInterna?: string;
}