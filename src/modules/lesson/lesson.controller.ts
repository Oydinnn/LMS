import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { LessonService } from './lesson.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { CourseAccessGuard } from 'src/common/guards/course-access.guard';

@ApiBearerAuth()
@ApiTags('Lessons')
@Controller('lesson')
export class LessonController {
  constructor(
    private readonly lessonService: LessonService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  // 1. CREATE LESSON
  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: "mentor bo'lim ichiga yangi dars qo'sholadi(Video bilan)" })
  @UseInterceptors(FileInterceptor('video'))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateLessonDto,
  ) {
    if (!file) throw new BadRequestException('Video yuklanishi shart!');

    // Videoni Cloudinary-ga yuklash
    const videoUrl = await this.cloudinary.uploadVideo(file);

    return this.lessonService.create({ ...dto, video: videoUrl });
  }


  @Post('Progress/:lessonId/complete')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lessonni idsini kiritish kerak view:true bulishi uchun, darsni tugatilgan (ko\'rildi) deb belgilash' })
  async completeLesson(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Req() req: any,
  ) {
    const userId = req.user.sub;
    return this.lessonService.markAsViewed(lessonId, userId);
  }

  

  @Get(':id')
  @UseGuards(JwtAuthGuard, CourseAccessGuard)
  @ApiOperation({
    summary: "Bitta darsni ko'rish (Faqat ruxsati borlar uchun yoki sotib olganlar), lessonda file, homework bor",
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonService.findOne(id);
  }


  @Get()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiOperation({
    summary: "admin, mentor barcha lessonlarni ko'ra oladi",
  })
  async findAll() {
    return this.lessonService.findAll();
  }

  

  // 3. REMOVE LESSON
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiOperation({ summary: "Darsni o'chirish admin va mentor" })
  @ApiParam({ name: 'id', description: 'Darsning UUID-si' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    // Darsni bazadan olish (video URL'ni topish uchun)
    const lesson = await this.lessonService.findOne(id);

    // Cloudinary-dan videoni o'chirish (Agar video mavjud bo'lsa)
    if (lesson.video) {
      // Cloudinary URL'dan Public ID'ni ajratib olish kerak bo'lishi mumkin
      // Hozircha oddiyroq usulda o'chirishni chaqiramiz:
      const publicId = lesson.video.split('/').pop()?.split('.')[0];
      if (publicId) await this.cloudinary.deleteVideo(publicId);
    }

    return this.lessonService.remove(id);
  }
}
