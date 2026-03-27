import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiBody, ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { PurchaseCourseDto } from './dto/purchase-course.dto';

@ApiBearerAuth()
@ApiTags('Courses')
@Controller('course')
export class CourseController {
  constructor(
    private readonly courseService: CourseService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiOperation({ summary: 'mentor yangi kurs yaratadi (banner va intro video bilan)' })
  @ApiConsumes('multipart/form-data') // Form-data ekanini bildiradi
  @ApiBody({
    description: 'Kurs ma’lumotlari va fayllari',
    type: CreateCourseDto, // DTO-dagi binary format Swaggerda "Choose File" tugmasini chiqaradi
  })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'banner', maxCount: 1 },
      { name: 'intro_video', maxCount: 1 },
    ]),
  )
  async create(
    @UploadedFiles() files: { banner?: Express.Multer.File[], intro_video?: Express.Multer.File[] },
    @Body() createCourseDto: CreateCourseDto,
  ) {
    // 1. Banner tekshiruvi
    if (!files.banner || files.banner.length === 0) {
      throw new BadRequestException('Kurs banneri yuklanishi shart!');
    }

    // 2. Rasm yuklash
    const bannerUrl = await this.cloudinaryService.uploadImage(files.banner[0]);
    createCourseDto.banner = bannerUrl;

    // 3. Video yuklash (ixtiyoriy)
    if (files.intro_video && files.intro_video.length > 0) {
      const videoUrl = await this.cloudinaryService.uploadVideo(files.intro_video[0]);
      createCourseDto.intro_video = videoUrl;
    }

    // 4. Bazaga saqlash
    return this.courseService.create(createCourseDto);
  }


  @Post(':id/purchase')
  @UseGuards(JwtAuthGuard) // Faqat login qilganlar uchun
  @ApiOperation({ summary: 'student course idsi orqali kursni sotib ololadi' })
  async purchase(
    @Param('id') courseId: string, // UUID bo'lgani uchun string
    @Body() dto: PurchaseCourseDto,
    @Req() req: any,
  ) {
    const userId = req.user.sub; 
    return this.courseService.purchase(courseId, userId, dto);
  }


  @Get()
  @ApiOperation({ summary: 'published:true courselar ruyxatini hamma kuroladi, falselarni admin kuroladi' })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR, Role.ASSISTANT, Role.STUDENT)
  findAll(
    @Req() req: any
  ) {
    const userRole = req.user.role
    return this.courseService.findAll(userRole);
  }
  
  @Get('my-purchased')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Talaba sotib olgan kurslar ro\'yxati' })
  async getMyCourses(@Req() req: any) {
    return this.courseService.findMyPurchasedCourses(req.user.sub);
  }

  // @Get(':id')
  // findOne(@Param('id', ParseUUIDPipe) id: string) {
  //   return this.courseService.findOne(id);
  // }


@Get(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({ summary: 'student bitta kursni barcha ma\'lumotlari bilan ololadi faqat video va fayllar tulov qilinsa keyin ochiladi ' })
async findOne(
  @Param('id', ParseUUIDPipe) id: string,
  @Req() req: any
) {
  // Bu yerda userId ixtiyoriy bo'lishi mumkin (agar login qilgan bo'lsa)
  const userId = req.user?.sub; 
  return this.courseService.findOne(id, userId);
}

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  @ApiOperation({ summary: 'admin mentor yaratgan kursni tekshirib, published:true qiladi' })
  update(@Param('id', ParseUUIDPipe) id: string) {
    return this.courseService.update(id);
  }


  @Delete(':id')
  @ApiOperation({ summary: 'admin kursni uchiraoladi' })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.courseService.remove(id);
  }

}