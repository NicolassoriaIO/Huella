import {Transform, Type} from "class-transformer";
import { IsEmail, IsInt, IsNotEmpty, IsString, MaxLength, Min } from "class-validator";

export class CrearSolicitudDto{
@Type(() => Number) @IsInt() @Min(1) animalId!: number;
@Transform(({value})=> typeof value === "string" ? value.trim() : value) @IsString() @IsNotEmpty() @MaxLength(150) nombre!: string;
@Transform(({value})=> typeof value === "string" ? value.trim() : value) @IsString() @IsNotEmpty() @MaxLength(30) telefono!: string;
@Transform(({value})=> typeof value === "string" ? value.trim().toLowerCase() : value) @IsString() @IsNotEmpty() @IsEmail() @MaxLength(150) correo!: string;
@Transform(({value})=> typeof value === "string" ? value.trim() : value) @IsString() @IsNotEmpty() @MaxLength(150) zona!: string;
@Transform(({value})=> typeof value === "string" ? value.trim() : value) @IsString() @IsNotEmpty()  motivacion!: string;


}
