import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsInt, IsNotEmpty, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ExamAnswer } from '@prisma/client';

// Har bir alohida javob uchun klass
class StudentAnswerDto {
  @ApiProperty({ example: 101 }) // Savolning ID-si
  @IsInt()
  @IsNotEmpty()
  exam_id: number;

  @ApiProperty({ enum: ExamAnswer, example: 'variantA' }) // Student tanlagan javob
  @IsEnum(ExamAnswer)
  student_answer: ExamAnswer;
}

export class SubmitExamDto {
  @ApiProperty({ example: 1 }) // Section ID-si
  @IsInt()
  @IsNotEmpty()
  section_lesson_id: number;

  @ApiProperty({ type: [StudentAnswerDto] }) // Javoblar ro'yxati
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StudentAnswerDto)
  answers: StudentAnswerDto[];
}