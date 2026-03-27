import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class LessonFileService {
  constructor(private prisma: PrismaService) {}

  async createMany(data: any[]) {
    // createMany barcha fayllarni bitta so'rovda bazaga yozadi
    return this.prisma.lessonFile.createMany({
      data: data,
    });
  }

  // async findByLesson(lessonId: string) {
  //   return this.prisma.lessonFile.findMany({
  //     where: { lesson_id: lessonId },
  //   });
  // }

  async remove(id: number) {
    const file = await this.prisma.lessonFile.findUnique({ where: { id } });
    if (!file) throw new NotFoundException('Fayl topilmadi');

    return this.prisma.lessonFile.delete({ where: { id } });
  }
}