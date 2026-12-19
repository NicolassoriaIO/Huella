import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefugiosModule } from './refugios/refugios.module.js';
import { AnimalesModule } from './animales/animales.module.js';
import { SolicitudesModule } from './solicitudes/solicitudes.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    
    }),
    TypeOrmModule.forRootAsync({
      inject: [
        ConfigService
        
      ],
      
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.getOrThrow<string>('DB_HOST'),
        username: config.getOrThrow<string>('DB_USER'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_NAME'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        autoLoadEntities: true,
        synchronize: false

      })
    }),

    RefugiosModule,
    AnimalesModule,
    SolicitudesModule,
    AuthModule
  ],
  
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
