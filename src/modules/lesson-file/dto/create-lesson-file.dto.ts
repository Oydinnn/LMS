import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateLessonFileDto {
  @ApiProperty({ example: 'uuid-dars-id-shu-yerga' })
  @IsUUID()
  @IsNotEmpty()
  lesson_id: string;

  @ApiPropertyOptional({ example: 'Dars uchun qo\'shimcha materiallar' })
  @IsString()
  @IsOptional()
  note?: string;

  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' }, description: 'Dars fayllari' })
  files: any[];
}