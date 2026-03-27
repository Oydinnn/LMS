import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { CourseLevel } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateCourseDto {
  @ApiProperty({ example: 'Node.js Backend Pro' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Kurs haqida batafsil...' })
  @IsString()
  @IsNotEmpty()
  about: string;

  @ApiProperty({ example: 1200000 })
  @IsNumber()
  @Type(() => Number)
  price: number;

  @ApiProperty({ enum: CourseLevel, default: CourseLevel.BEGINNER })
  @IsEnum(CourseLevel)
  @IsOptional()
  level?: CourseLevel;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Type(() => Number)
  category_id: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Type(() => Number)
  mentor_id: number;

  // SWAGGER UCHUN FAYL MAYDONLARI (Validatsiya qo'ymaymiz!)
  @ApiProperty({ type: 'string', format: 'binary', description: 'Kurs banneri (Rasm)' })
  banner: any;

  @ApiPropertyOptional({ type: 'string', format: 'binary', description: 'Intro video' })
  intro_video?: any;
}