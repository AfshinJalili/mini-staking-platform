import { IsUUID } from 'class-validator';

export class RejectTransactionDto {
  @IsUUID()
  id: string;
}
