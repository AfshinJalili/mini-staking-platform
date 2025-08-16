import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetTaxRateDto {
  @ApiProperty({
    example: 0.05,
    description: 'Tax rate as decimal (e.g., 0.05 = 5%)',
  })
  @IsNumber()
  @Min(0)
  taxRate: number;
}
