import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Refugio } from "../../refugios/entities/refugio.entity.js";
@Entity('animales')
export class Animal{
    @PrimaryGeneratedColumn('identity', {generatedIdentity: 'ALWAYS'})
    id!: number;
    @Column({ name: 'refugio_id', type: 'int', })
    refugioId!:number;
    @ManyToOne(() => Refugio, {nullable: false})
    @JoinColumn({name: 'refugio_id'})
    refugio!: Refugio;

    @Column({type: 'varchar', length: 150})
    nombre!: string;

    @Column({type: "varchar", length:50})
    especie!: string;

    @Column({type: 'varchar', length: 50, nullable: true})
    raza!: string | null;

    @Column({type: 'text', nullable: true})
    descripcion!: string | null;

    @Column({type: 'varchar', length: 50, default:'EN_RECUPERACION'})
    estado!: string;

    @Column({name:'foto_url', type: 'varchar', length: 300, nullable:true})
    fotoUrl!: string | null

    @Column({type: 'boolean', default: false})
    publicado!: boolean;

    @CreateDateColumn({name: 'creado_en', type: 'timestamptz'})
    creadoEn!: Date;

   
}