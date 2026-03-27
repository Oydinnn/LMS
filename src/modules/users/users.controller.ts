import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { PaginationDto } from '../auth/dto/pagination.dto';
import { UpdateUserDto } from '../auth/dto/update-user.dto';
import { CreateAdminDto } from './dto/create.admin.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiBearerAuth()
@ApiTags('Profile')
@Controller('profile')
export class UsersController {
  constructor(private readonly userService: UsersService) {}



  // getMe
  @ApiBearerAuth()
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: Request) {
    // console.log(req['user']);
    return this.userService.getMe(req['user'].sub);
  }

  // update me

  @ApiBearerAuth()
  @ApiOperation({ summary: "o'zining profil ma'lumotlarini yangilash" })
  @ApiConsumes('multipart/form-data')
  @UseGuards(JwtAuthGuard)
  @Patch('update-me')
  @UseInterceptors(FileInterceptor('image'))
  async updateMe(
    @Req() req: any,
    @Body() payload: UpdateUserDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const userId = req.user.sub || req.user.id;
    return this.userService.updateMe(userId, payload, file);
  }





  // GET ALL ADMINS
  @ApiOperation({
    summary: `${Role.SUPERADMIN} barcha adminlarni ko\'rish`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN)
  @Get('admin/all')
  getAllAdmins() {
    return this.userService.getAllAdmins();
  }


  // GET ALL USERS

  @ApiOperation({
    summary: `${(Role.SUPERADMIN, Role.ADMIN)} barcha userlarni ko\'rish`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  @Get('users/all')
  getAllUsers(@Query() pagination: PaginationDto) {
    return this.userService.getAllUsers(pagination);
  }


  // POST 
  @ApiOperation({
    summary: `SUPERADMIN adminni register qilib, loginga phone va parol qaytaradi`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN)
  @Post()
  create(@Body() payload: CreateAdminDto) {
    console.log(payload);
    
    return this.userService.create(payload);
  }


  // UPDATE 
  @ApiOperation({
    summary: `${(Role.SUPERADMIN, Role.ADMIN)} xohlagan userini update qilaoladi`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: UpdateUserDto,
  ) {
    return this.userService.update(id, payload);
  }



  // DELETE ADMIN
  @ApiOperation({
    summary: `${Role.SUPERADMIN}`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN)
  @Delete('admin/:id')
  deleteAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.userService.deleteAdmin(id);
  }

  // DELETE USER
  @ApiOperation({
    summary: `${Role.ADMIN}`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  @Delete('user/:id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.userService.deleteUser(id);
  }
}
