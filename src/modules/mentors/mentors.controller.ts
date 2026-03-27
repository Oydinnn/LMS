import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { MentorsService } from './mentors.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { CreateMentorDto } from './dto/create-mentor.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UpdateMentorDto } from './dto/update-mentor-dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiBearerAuth()
@Controller('mentors')
export class MentorsController {
  constructor(private readonly mentorService: MentorsService) {}

  @Post('admin/create')
  @ApiOperation({ summary: "Admin mentorni register qilib login va  parol beradi" })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  create(@Body() dto: CreateMentorDto) {
    return this.mentorService.createMentorByAdmin(dto);
  }

  // Mentorlar ro'yxatini hamma ko'rishi mumkin
  @ApiOperation({ summary: "Mentorlar ro'yxatini hamma ko'rishi mumkin" })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.STUDENT)
  @Get()
  getAll() {
    return this.mentorService.getAll();
  }

 
  // Mentor o'z profilini update qilish
  @ApiOperation({ 
    summary: "Mentor o'zining ijtimoiy tarmoqlarini biriktirishi mumkin va aboutni update qilishi mumkin" 
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN, Role.MENTOR)
  @Patch('profile')
  updateMyProfile(
    @CurrentUser() user: { id: number; role: string },
    @Body() payload: UpdateMentorDto,
  ) {
    return this.mentorService.updateMentor(user.id, payload);
  }

  // delete
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  @Delete('mentor/:user_id')
  deleteMentor(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.mentorService.deleteMentor(user_id);
  }
}
