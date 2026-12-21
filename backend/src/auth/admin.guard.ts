import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from "@nestjs/common";
import type { RequestConUsuario } from "./jwt-auth.guard.js";

@Injectable()
export class AdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<RequestConUsuario>();

        if (request.usuario?.rol !== "ADMIN") {
            throw new ForbiddenException(
                "Solo un administrador puede acceder a esta sección",
            );
        }

        return true;
    }
}
