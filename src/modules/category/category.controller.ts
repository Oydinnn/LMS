import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category-dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';

@ApiBearerAuth()
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiOperation({
    summary: `ADMIN category yarataoladi`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Get()
  @ApiOperation({
    summary: `hamma categorylarni ko'ra oladi`,
  })
  findAll() {
    return this.categoryService.findAll();
  }

  @Delete(':id')
  @ApiOperation({
    summary: `ADMIN categoryni delete qiloladi`,
  })
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(Role.SUPERADMIN, Role.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(id);
  }
}
