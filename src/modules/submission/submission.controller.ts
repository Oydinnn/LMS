import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SubmissionService } from "./submission.service";
import { JwtAuthGuard } from "src/common/guards/jwt-auth.guard";
import { RoleGuard } from "src/common/guards/role.guard";
import { Roles } from "src/common/decorators/role";
import { Role } from "@prisma/client";
import { FileInterceptor } from "@nestjs/platform-express";
import { CreateSubmissionDto } from "./dto/create-submission.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";
import { UpdateSubmissionDto } from "./dto/update-submission.dto";

@ApiTags('Homework Submissions')
@ApiBearerAuth()
@Controller('submission')
export class SubmissionController {
  constructor(
    private readonly submissionService: SubmissionService,
    private readonly cloudinary: CloudinaryService,
  ) {}


@Post()
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(Role.STUDENT, Role.ADMIN)
@ApiConsumes('multipart/form-data')
@UseInterceptors(FileInterceptor('file'))
async create(
  @UploadedFile() file: Express.Multer.File,
  @Body() dto: CreateSubmissionDto,
  @Req() req: any,
) {
  if (!req.user || !req.user.sub) {
    throw new BadRequestException("Foydalanuvchi aniqlanmadi (JWT token xatosi)");
  }

  const cloudinaryResponse:any = await this.cloudinary.uploadFile(file);
  return this.submissionService.create({ 
    ...dto, 
    // file: cloudinaryResponse, 
    file: typeof cloudinaryResponse === 'string' ? cloudinaryResponse : cloudinaryResponse.secure_url,
    user_id: req.user.sub
  });
}



  @Get('homework/:homeworkId')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.MENTOR, Role.ADMIN, Role.SUPERADMIN)
  @ApiOperation({ summary: 'Bitta vazifaga kelgan barcha javoblarni ko\'rish (Mentor uchun)' })
  async findByHomework(
    @Param('homeworkId', ParseIntPipe) homeworkId: number
  ) {
    return this.submissionService.findByHomework(homeworkId);
  }

  

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Talabaning o\'ziga tegishli barcha topshirilgan vazifalarini olish' })
  async getMySubmissions(@Req() req: any) {
    const studentId = req.user.sub; // Yodingizda bo'lsa, sizda 'sub' kelayotgan edi
    return this.submissionService.findByStudent(studentId);
  }



  @Patch(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.MENTOR, Role.ADMIN, Role.SUPERADMIN)
  @ApiOperation({ summary: 'Vazifani tekshirish va statusni yangilash' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSubmissionDto,
  ) {
    return this.submissionService.update(id, dto);
  }
}