import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { StakingRound } from './staking-round.entity';

@Entity()
export class ProfitRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { eager: false })
  user: User;

  @ManyToOne(() => StakingRound, { eager: false })
  round: StakingRound;

  @Column('int')
  averageBalanceCents: number;

  @Column('decimal', { precision: 5, scale: 2 })
  profitRate: number;

  @Column('int')
  profitAmountCents: number;

  @CreateDateColumn()
  createdAt: Date;
}
