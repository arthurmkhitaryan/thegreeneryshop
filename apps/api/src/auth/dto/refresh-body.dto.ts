import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshBodyDto {
  @ApiPropertyOptional({
    description: 'Use when cookies are not sent (cross-origin SPA).',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
