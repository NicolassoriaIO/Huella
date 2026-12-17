import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn  } from "typeorm";
import { Animal } from "../../animales/entities/animal.entity.js";

@Entity('solicitudes')
export class Solicitud{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id!: number;

    @Column({name: 'animal_id', type: 'int', nullable: false})
    animalId!: number;
    @ManyToOne(() =>Animal,{nullable: false})
    @JoinColumn({name: 'animal_id'})
    animal!: Animal;


     @Column({type: 'varchar', length: 150})
     nombre!: string;

     @Column({type: 'varchar', length:30 })
     telefono!: string;

    @Column({type: 'varchar', length: 150})
    correo!: string;

    @Column({type: 'varchar', length: 150})
    zona!: string;

    @Column({type: 'text'})
    motivacion!: string;

    @Column({name: 'estado', type: 'varchar', length: 20, default: 'PENDIENTE'})
    estado!: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

    @Column({name: 'nota_interna',type: 'text', nullable: true})
    notaInterna!: string | null;

    @CreateDateColumn({name: 'creado_en', type: 'timestamptz'})
    creadoEn!: Date;
}   