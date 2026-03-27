import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { ExamAnswer } from '@prisma/client';

export class CreateExamDto {
  @ApiProperty({ example: 'NestJS nima?' })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({ example: 'Framework' })
  @IsString()
  @IsNotEmpty()
  variantA: string;

  @ApiProperty({ example: 'Library' })
  @IsString()
  @IsNotEmpty()
  variantB: string;

  @ApiProperty({ example: 'Language' })
  @IsString()
  @IsNotEmpty()
  variantC: string;

  @ApiProperty({ example: 'Database' })
  @IsString()
  @IsNotEmpty()
  variantD: string;

  @ApiProperty({ enum: ExamAnswer, example: 'variantA' })
  @IsEnum(ExamAnswer)
  answer: ExamAnswer;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  section_lesson_id: number;
}