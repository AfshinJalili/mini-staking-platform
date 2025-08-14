import { IsDecimal, IsPositive } from 'class-validator';

export class SetProfitRateDto {
  @IsDecimal({ decimal_digits: '1,2' })
  @IsPositive()
  profitRate: number;
}
