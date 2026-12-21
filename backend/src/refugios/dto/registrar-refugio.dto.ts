import { Transform } from "class-transformer";
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from "class-validator";

export class RegistrarRefugioDto {
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    nombre!: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    ciudad!: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    telefono!: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim().toLowerCase() : value,
    )
    @IsString()
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(150)
    correoContacto!: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === "string" ? value.trim() : value,
    )
    @IsString()
    @MaxLength(255)
    descripcion?: string;

    @Transform(({ value }) =>
        typeof value === "string" ? value.trim().toLowerCase() : value,
    )
    @IsString()
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(150)
    correoAcceso!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(8)
    @MaxLength(72)
    password!: string;
}
