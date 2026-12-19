import { Controller, Body, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import type {Response} from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import type { RequestConUsuario } from './jwt-auth.guard.js';



@Controller('api/auth')
export class AuthController {
constructor(
    private readonly authService: AuthService,
) {}
@Post('login')
async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
){
        const {token, usuario} = await this.authService.login(dto.correo, dto.password);
        res.cookie("huella_token", token, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 2 * 60 * 60 * 1000,
        });
        return {usuario};
    }
    @Post('logout')
    logout(@Res({ passthrough: true }) res: Response){
        res.clearCookie("huella_token");
        return {message: "Sesión cerrada"};     
    }

    @Get("me")
    @UseGuards(JwtAuthGuard)
    me(@Req() req: RequestConUsuario){
    const usuario = req.usuario!;
        return {
            id: usuario.sub,
            correo: usuario.correo,
            rol: usuario.rol,
            refugioId: usuario.refugioId,
        };
    }

}
