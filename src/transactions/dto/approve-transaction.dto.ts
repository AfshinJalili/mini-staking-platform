import { IsUUID } from 'class-validator';

export class ApproveTransactionDto {
  @IsUUID()
  id: string;
}
