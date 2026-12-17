import { Entity,PrimaryGeneratedColumn,Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Refugio } from "../../refugios/entities/refugio.entity.js";

@Entity('usuarios')
export class Usuario{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'} )
    id!: number;

    @Column({type: 'varchar', length:150, unique: true})
    correo!: string;

    @Column({name: 'password_hash', type: 'varchar', length: 255, select: false})
    passwordHash!: string;

    @Column({type: 'varchar', length: 20, default: 'REFUGIO'})
    rol! : 'ADMIN' | 'REFUGIO';
    
    @Column({name: 'refugio_id', type: 'int', nullable: true})
    refugioId!: number | null;
    @ManyToOne(() =>Refugio, {nullable:true})
    @JoinColumn({name: 'refugio_id'})
    refugio!: Refugio | null;

    @Column({type: 'boolean', default: true})
    activo!: boolean;

    @CreateDateColumn({name: 'creado_en', type: 'timestamptz'})
    creadoEn!: Date;
}

