import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SectionService } from './section.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';

@ApiBearerAuth()
@ApiTags('Sections')
@Controller('section')
export class SectionController {
  constructor(private readonly sectionService: SectionService) {}

  // 1. ADMIN VA MENTOR UCHUN: Yangi bo'lim yaratish
  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiOperation({ summary: "Admin va mentor kurs uchun yangi bo'lim yaratadi" })
  async create(@Body() dto: CreateSectionDto) {
    return this.sectionService.create(dto);
  }

  // 2. MENTOR VA ADMIN UCHUN: Oddiy ro'yxat (Hamma narsa ochiq)
  // @Get('course/:courseId')
  // @UseGuards(JwtAuthGuard)
  // @ApiOperation({ summary: "Kursga tegishli barcha bo'limlarni (oddiy) ko'rish" })
  // async findByCourse(@Param('courseId', ParseUUIDPipe) courseId: string) {
  //   return this.sectionService.findByCourse(courseId);
  // }

  // 3. STUDENT UCHUN: Qulflangan/Ochiqlik statusi bilan olish
  // @Get('course/:courseId/status')
  // @UseGuards(JwtAuthGuard)
  // @ApiOperation({ 
  //   summary: "Student uchun bo'limlarni qulflanganlik statusi (isLocked) bilan olish" 
  // })
  // async findByCourseWithStatus(
  //   @Param('courseId', ParseUUIDPipe) courseId: string,
  //   @Req() req: any,
  // ) {
  //   // JWT tokendan foydalanuvchi ID sini olamiz
  //   const userId = req.user.sub; 
  //   return this.sectionService.findByCourseWithStatus(courseId, userId);
  // }
}