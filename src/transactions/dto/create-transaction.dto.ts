import { IsEnum, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../transaction.entity';

export class CreateTransactionDto {
  @ApiProperty({
    enum: TransactionType,
    example: TransactionType.DEPOSIT,
    description: 'Type of transaction',
  })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({
    example: 10000,
    description: 'Amount in cents (e.g., 10000 = $100.00)',
  })
  @IsInt()
  @Min(1)
  amountCents: number;
}
