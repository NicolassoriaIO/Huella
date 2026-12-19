import { Transform } from "class-transformer";
import {IsIn, IsNotEmpty, IsOptional, IsString, MaxLength} from "class-validator";

export class CrearAnimalDto {
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre!: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.toUpperCase().trim() : value,
    )
    @IsString()
    @IsIn(["PERRO", "GATO"])
    @IsNotEmpty()
    @MaxLength(50)
    especie!: "PERRO" | "GATO";

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @MaxLength(50)
    raza?: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    descripcion?: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @MaxLength(300)
    fotoUrl?: string;
}