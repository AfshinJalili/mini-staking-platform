import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum StakingRoundStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  PROCESSED = 'processed',
}

@Entity()
export class StakingRound {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('date')
  startDate: Date;

  @Column('date')
  endDate: Date;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  profitRate: number;

  @Column({
    type: 'enum',
    enum: StakingRoundStatus,
    default: StakingRoundStatus.OPEN,
  })
  status: StakingRoundStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
