import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class LessonService {
  constructor(private prisma: PrismaService) {}

  async create(dto: any) {
    return this.prisma.lesson.create({
      data: {
        name: dto.name,
        about: dto.about,
        video: dto.video,
        section_id: Number(dto.section_id),
      },
    });
  }

  async findOne(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        section: {
          select: {
            name: true,
            course: { select: { name: true, id: true } },
          },
        },
        files: true,
        homework: true,
      },
    });

    if (!lesson) {
      throw new NotFoundException(`ID: ${id} bo'lgan dars topilmadi`);
    }

    return lesson;
  }

  async findAll() {
    const lessons = await this.prisma.lesson.findMany({
      include: {
        section: {
          select: {
            name: true,
            course: {
              select: {
                name: true,
                id: true,
              },
            },
          },
        },
        files: true,
        homework: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return lessons;
  }

  async remove(id: string) {
    // Darsni o'chirish (Cascade onDelete schema-da o'rnatilgan bo'lsa,
    // unga tegishli fayllar va homeworklar ham o'chadi)
    return this.prisma.lesson.delete({
      where: { id },
    });
  }

  async markAsViewed(lessonId: string, userId: number) {
    // 1. Dars borligini tekshiramiz
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Dars topilmadi');
    }

    // 2. Sxemangizdagi 'view' maydoni bilan ishlaymiz
    return this.prisma.lessonView.upsert({
      where: {
        lesson_id_user_id: {
          lesson_id: lessonId,
          user_id: userId,
        },
      },
      update: {
        view: true, // Agar avval ko'rilgan bo'lsa, shunchaki true bo'lib qolaveradi
      },
      create: {
        lesson_id: lessonId,
        user_id: userId,
        view: true, // Birinchi marta yaratilganda true bo'ladi
      },
    });
  }
}
