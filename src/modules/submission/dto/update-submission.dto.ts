import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { HomeworkSubStatus } from '@prisma/client';
import { CreateSubmissionDto } from './create-submission.dto';

export class UpdateSubmissionDto extends PartialType(CreateSubmissionDto) {
  @ApiPropertyOptional({ 
    enum: HomeworkSubStatus, 
    example: 'APPROVED',
    description: 'Vazifa holati (Faqat Mentor/Admin uchun)' 
  })
  @IsEnum(HomeworkSubStatus)
  @IsOptional()
  status?: HomeworkSubStatus;

  @ApiPropertyOptional({ 
    example: 'Kodingizda xatolik bor, qayta ko\'ring.',
    description: 'Mentorning rad etish sababi yoki izohi' 
  })
  @IsString()
  @IsOptional()
  reason?: string;
}