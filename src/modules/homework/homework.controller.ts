import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { HomeworkService } from './homework.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateHomeworkDto } from './dto/create-homework.dto';

@ApiBearerAuth()
@Controller('homework')
export class HomeworkController {
  constructor(
    private readonly cloudinary: CloudinaryService,
    private readonly homeworkService: HomeworkService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Mentor uy ishi yaratadi' })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateHomeworkDto,
  ) {
    let fileUrl = '';
    if (file) {
      fileUrl = await this.cloudinary.uploadFile(file);
    }

    return this.homeworkService.create({ ...dto, file: fileUrl });
  }

 
 
 
 @Get('full-section/:sectionId')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Section ID orqali barcha darslar, vazifalar va topshirilgan javoblar holatini olish',
  })
  async getFullSection(
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Req() req: any
  ) {
    const userId = req.user.sub; // JWT tokendan olingan user ID
    return this.homeworkService.findBySectionId(userId, sectionId);
  }

  @Delete(':id')
  @ApiOperation({ summary: "Mentor o'z uy ishini o'chiradi" })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  async remove(
    @Param('id') id: string,
    @Req() req: Request
  ) {
    const user = req['user'];
    return this.homeworkService.remove(+id, {
      id: req['user'].id,
      role: req['user'].role,
    });
  }
}
