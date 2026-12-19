import {Injectable, UnauthorizedException} from '@nestjs/common';
import {UsuariosService} from "../usuarios/usuarios.service.js";
import {JwtService} from "@nestjs/jwt";
import bcrypt from 'bcryptjs';


@Injectable()
export class AuthService{
    constructor(
        private readonly usuarioService: UsuariosService,
        private readonly jwtService: JwtService,
    ){}

    async login(correo: string, password: string): Promise<{token: string, 
        usuario:{
        id: number,
        correo: string,
        rol: "ADMIN" | "REFUGIO",
        refugioId: number | null,
        };
    }>{
        const usuario = await this.usuarioService.buscarUsuarioporCorreo(correo);
        if(usuario === null || !usuario.activo ){
            throw new UnauthorizedException('Credenciales inválidas');
        }
        const coincide = await bcrypt.compare(password, usuario.passwordHash);
        if(!coincide){
            throw new UnauthorizedException('Credenciales inválidas');
        }
        const token = await this.jwtService.signAsync({
            sub: usuario.id,
            correo: usuario.correo,
            rol: usuario.rol,
            refugioId: usuario.refugioId,
        });
        return {
            token,
            usuario: {
                id: usuario.id,
                correo: usuario.correo,
                rol: usuario.rol,
                refugioId: usuario.refugioId,
            }
        };
    }
}
        