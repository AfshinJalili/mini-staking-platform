import { IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class SetProfitRateDto {
  @ApiProperty({
    example: 2.5,
    description: 'Profit rate as percentage (e.g., 2.5 = 2.5%)',
    minimum: 0,
    maximum: 100,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  profitRate: number;
}
