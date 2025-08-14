import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class PlatformSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  taxRate: number;
}
