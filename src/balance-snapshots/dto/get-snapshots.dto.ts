import { IsUUID, IsOptional, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetSnapshotsDto {
  @ApiPropertyOptional({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'User ID to filter snapshots',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({
    example: '2023-01-01',
    description: 'Start date for filtering snapshots (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({
    example: '2023-12-31',
    description: 'End date for filtering snapshots (YYYY-MM-DD)',
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;
}
