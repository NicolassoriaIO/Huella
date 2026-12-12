import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getBienvenida(): string {
    return 'Bienvenido a Huella';
  }
}
