import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";

export class CreateLessonDto {
  @ApiProperty({ example: '1.1-dars: NestJS o\'rnatish' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Ushbu darsda biz loyihani boshlaymiz...' })
  @IsString()
  @IsNotEmpty()
  about: string;

  @ApiProperty({ example: 1, description: 'Qaysi bo\'limga tegishli ekanligi (ID)' })
  @IsNumber()
  @Type(() => Number)
  section_id: number;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Dars videosi' })
  video: any;
}