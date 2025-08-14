import { IsEnum, IsInt, Min } from 'class-validator';
import { TransactionType } from '../transaction.entity';

export class CreateTransactionDto {
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsInt()
  @Min(1)
  amountCents: number;
}
