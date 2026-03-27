import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubmissionDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @Type(() => Number)
  homework_id: number;

  @ApiPropertyOptional({ example: 'Vazifa bo\'yicha qo\'shimcha tushuntirish matni...' })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Javob fayli' })
  file: any;
}