import {CanActivate, ExecutionContext, Injectable, UnauthorizedException} from '@nestjs/common';
import {JwtService} from "@nestjs/jwt";
import type {Request} from "express";

export interface UsuarioJwt{
    sub: number;
    correo: string;
    rol: "ADMIN" | "REFUGIO";
    refugioId: number | null;
}

export type RequestConUsuario = Request & {usuario?: UsuarioJwt};

@Injectable()
export class JwtAuthGuard implements CanActivate{
    constructor(private readonly jwtService: JwtService){}
    async canActivate(context: ExecutionContext): Promise<boolean>{
        const request = context.switchToHttp().getRequest<RequestConUsuario>();
        const token = request.cookies?.["huella_token"];
        if(typeof token !== "string"){
            throw new UnauthorizedException('Tenés que iniciar sesión para acceder a este recurso');
        }
        try{
            const payload = await this.jwtService.verifyAsync<UsuarioJwt>(token);
            request.usuario = payload;
            return true;    
        }catch{
            throw new UnauthorizedException('Sesión inválida o vencida');
        }
    }
}