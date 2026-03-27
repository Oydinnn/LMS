import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateSectionDto {
  @ApiProperty({ example: '1-bo\'lim: Kirish va O\'rnatish' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'course-uuid-shu-yerga-qo\'yiladi' })
  @IsUUID()
  @IsNotEmpty()
  course_id: string;
}