import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateHomeworkDto {
  @ApiProperty({ example: 'NestJS-da CRUD yozing' })
  @IsString()
  @IsNotEmpty()
  task: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  file?: any; 

  @ApiProperty({ example: 'uuid-dars-id' })
  @IsUUID()
  @IsNotEmpty()
  lesson_id: string;
}
