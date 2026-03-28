import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { I18nCategoryNameDto, I18nTextDto } from './i18n-text.dto';

export class CreateCategoryAdminDto {
  @ApiProperty({ type: I18nCategoryNameDto })
  @ValidateNested()
  @Type(() => I18nCategoryNameDto)
  name: I18nCategoryNameDto;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  slug: string;

  @ApiPropertyOptional({ type: I18nTextDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => I18nTextDto)
  description?: I18nTextDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  image?: string;
}

export class UpdateCategoryAdminDto {
  @ApiPropertyOptional({ type: I18nCategoryNameDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => I18nCategoryNameDto)
  name?: I18nCategoryNameDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  slug?: string;

  @ApiPropertyOptional({ type: I18nTextDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => I18nTextDto)
  description?: I18nTextDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  image?: string;
}
