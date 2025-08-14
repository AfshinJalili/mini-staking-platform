import { IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class SetProfitRateDto {
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  profitRate: number;
}
