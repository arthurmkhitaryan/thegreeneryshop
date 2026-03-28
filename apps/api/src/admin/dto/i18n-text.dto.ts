import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/** Long-form translations (product body, care, SEO). */
export class I18nTextDto {
  @ApiProperty()
  @IsString()
  @MaxLength(20000)
  en: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  ru?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  hy?: string;
}

/** Product title — English required for slug/catalog consistency. */
export class I18nProductNameDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  en: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ru?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  hy?: string;
}

/** Category name — English required. */
export class I18nCategoryNameDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  en: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  ru?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  hy?: string;
}
