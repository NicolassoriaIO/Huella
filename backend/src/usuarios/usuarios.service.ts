import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {Usuario} from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService{
    constructor(
        @InjectRepository(Usuario)
        private readonly usuariosRepository : Repository<Usuario>
    ){}

    buscarUsuarioporCorreo(correo: string): Promise<Usuario | null> {
        return this.usuariosRepository.findOne({
            where: {correo: correo},
            select: {
                id: true,
                correo: true,
                passwordHash: true,
                rol: true,
                refugioId: true,
                activo: true
            }
        });
    }
}
