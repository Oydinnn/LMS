import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  Req,
} from '@nestjs/common';
import { ExamService } from './exam.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SubmitExamDto } from './dto/submit-exam.dto';

@ApiTags('Exams')
@ApiBearerAuth()
@Controller('exam')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Get('section/:sectionId')
  @UseGuards(JwtAuthGuard)
  async getBySection(
    @Param('sectionId', ParseIntPipe) sectionId: number
  ) {
    return this.examService.findBySection(sectionId);
  }

  @Post()
  @ApiOperation({ summary: 'Mentor exam yaratishi uchun' })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.MENTOR, Role.ADMIN, Role.SUPERADMIN)
  async create(@Body() dto: CreateExamDto) {
    return this.examService.create(dto);
  }


  
  @Post('submit')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Test javoblarini yuborish va natijani olish, STUDENT uchun' })
  async submit(
    @Body() dto: SubmitExamDto, 
    @Req() req: any
  ) {
    const userId = req.user.sub;
    return this.examService.submitExam(userId, dto);
  }
  }
