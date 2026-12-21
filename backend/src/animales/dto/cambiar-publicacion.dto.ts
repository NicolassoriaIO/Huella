import { IsBoolean } from "class-validator";

export class CambiarPublicacionDto {
    @IsBoolean()
    publicado!: boolean;
}
