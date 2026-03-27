import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category-dto';

@Injectable()
export class CategoryService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    // Bir xil nomli kategoriya borligini tekshirish
    const exists = await this.prisma.courseCategory.findFirst({
      where: { name: dto.name },
    });
    if (exists) throw new ConflictException('Bunday kategoriya allaqachon mavjud');

    return this.prisma.courseCategory.create({
      data: { name: dto.name },
    });
  }

  async findAll() {
    return this.prisma.courseCategory.findMany({
      include: {
        _count: {
          select: { courses: true }, // Nechta kurs borligini ko'rish uchun
        },
      },
    });
  }

  async remove(id: number) {
    const category = await this.prisma.courseCategory.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Kategoriya topilmadi');

    return this.prisma.courseCategory.delete({ where: { id } });
  }
}