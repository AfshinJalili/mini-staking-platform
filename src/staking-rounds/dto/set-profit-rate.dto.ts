import { IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class SetProfitRateDto {
  @ApiProperty({
    example: 0.08,
    description: 'Profit rate as decimal (e.g., 0.08 = 8%)',
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  profitRate: number;
}
