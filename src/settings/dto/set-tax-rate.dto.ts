import { IsNumber, Min } from 'class-validator';

export class SetTaxRateDto {
  @IsNumber()
  @Min(0)
  taxRate: number;
}
