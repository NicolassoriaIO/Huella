import {Transform} from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator";

export class LoginDto{
    @Transform(({value})=> typeof value === "string" ? value.trim().toLowerCase() : value) @IsNotEmpty() @IsString() @IsEmail() @MaxLength(150) correo!: string;
    @IsNotEmpty() @IsString() @MaxLength(150) password!: string;
}
