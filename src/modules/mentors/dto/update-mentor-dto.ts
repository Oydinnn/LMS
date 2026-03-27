import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MaxLength,
} from 'class-validator';

export class UpdateMentorDto {
  // --- MentorProfile ma'lumotlari ---
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: "Mentor haqida ma'lumot bo'lishi shart" })
  @MaxLength(1000, { message: "Ma'lumot juda uzun (max 1000 belgi)" })
  about?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber({}, { message: "Tajriba raqam ko'rinishida bo'lishi kerak" })
  @Min(0, { message: "Tajriba manfiy bo'lishi mumkin emas" })
  experience?: number;

  // --- Ijtimoiy tarmoqlar (Ixtiyoriy) ---
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telegram?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  instagram?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({}, { message: "LinkedIn manzili noto'g'ri URL" })
  linkedin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({}, { message: "GitHub manzili noto'g'ri URL" })
  github?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({}, { message: "Veb-sayt manzili noto'g'ri URL" })
  website?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({}, { message: "Facebook manzili noto'g'ri URL" })
  facebook?: string;
}
