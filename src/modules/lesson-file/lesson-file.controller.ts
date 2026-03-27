import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { LessonFileService } from './lesson-file.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CreateLessonFileDto } from './dto/create-lesson-file.dto';
import { CourseAccessGuard } from 'src/common/guards/course-access.guard';

@ApiTags('Lesson Files')
@ApiBearerAuth()
@Controller('lesson-file')
export class LessonFileController {
  constructor(
    private readonly lessonFileService: LessonFileService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Darsga bir nechta fayl yuklash' })
  @UseInterceptors(FilesInterceptor('files')) // 'files' ko'plikda
  async create(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: CreateLessonFileDto,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Kamida bitta fayl yuklanishi shart!');
    }

    const uploadedFiles: any = [];

    // Har bir faylni Cloudinary-ga yuklash
    for (const file of files) {
      const fileUrl = await this.cloudinary.uploadFile(file);
      uploadedFiles.push({
        file: fileUrl,
        note: dto.note,
        lesson_id: dto.lesson_id,
      });
    }

    return this.lessonFileService.createMany(uploadedFiles);
  }

  // @Get('lesson/:lessonId')
  // @UseGuards(JwtAuthGuard, RoleGuard)
  // @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  // @ApiOperation({ summary: 'Darsga tegishli barcha fayllarni admin kuraoladi' })
  // @ApiParam({
  //   name: 'lessonId',
  //   description: 'lesson ID orqali olish',
  //   example: '550e8400-e29b-41d4-a716-446655440000',
  // })
  // async findByLesson(@Param('lessonId', ParseUUIDPipe) lessonId: string) {
  //   return this.lessonFileService.findByLesson(lessonId);
  // }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiOperation({ summary: "Faylni o'chirish MENTOR" })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.lessonFileService.remove(id);
  }
}
