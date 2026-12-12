import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";
@Entity('refugios')
export class Refugio{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id!: number;

    @Column({type: 'varchar', length: 255})
    nombre!:string;
    @Column({type:'varchar',length: 80 })
    ciudad!:string;
    @Column({type: 'varchar', length: 150})
    correo!:string;
    @Column({type: 'varchar', length: 30})
    telefono!:string;
    @Column({type: 'varchar', length: 255, nullable: true})
    descripcion!: string | null;
    @Column({type: 'boolean', default: false})
    activo!: boolean;
    @CreateDateColumn({name: 'creado_en', type: 'timestamptz'})
    creadoEn!: Date;
}