import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { PaidVia } from '@prisma/client';

export class PurchaseCourseDto {
  @ApiProperty({ enum: PaidVia, example: 'CLICK' })
  @IsEnum(PaidVia)
  @IsNotEmpty()
  paid_via: PaidVia;
}