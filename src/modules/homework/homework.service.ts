import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "src/core/prisma/prisma.service";
import { CreateHomeworkDto } from "./dto/create-homework.dto";
import { Role } from "@prisma/client";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";

@Injectable()
export class HomeworkService {
  constructor(
    private prisma: PrismaService,
    private cloudinary: CloudinaryService,
  ) {}

  async create(data: CreateHomeworkDto) {
  return this.prisma.homework.create({
    data: {
      task: data.task,
      file: data.file,
      lesson_id: data.lesson_id,
    },
  });
}

  

async findBySectionId(userId: number, sectionId: number) {
    // 1. Avval Section mavjudligini va uning kursini tekshiramiz
    const section = await this.prisma.sectionLesson.findUnique({
      where: { id: sectionId },
    });

    if (!section) {
      throw new NotFoundException("Bo'lim (Section) topilmadi");
    }

    // 2. Kursga ruxsatni tekshirish (PurchasedCourse orqali)
    const hasAccess = await this.prisma.purchasedCourse.findFirst({
      where: {
        user_id: userId,
        course_id: section.course_id,
      },
    });

    if (!hasAccess) {
      throw new ForbiddenException("Ushbu bo'lim darslarini ko'rish uchun kursni sotib olishingiz kerak");
    }

    // 3. Section ichidagi barcha darslarni, ularning vazifalarini va student yuborgan javoblarini olish
    return this.prisma.lesson.findMany({
      where: {
        section_id: sectionId,
      },
      include: {
        homework: {
          include: {
            // Studentning aynan shu vazifa bo'yicha yuborgan oxirgi javoblarini ko'rish
            submissions: {
              where: { user_id: userId },
              select: {
                id: true,
                status: true,
                text: true,
                file: true,
                reason: true,
                created_at: true
              },
              orderBy: { created_at: 'desc' }
            }
          }
        },
        // Dars ko'rilganlik holatini tekshirish
        views: {
          where: { user_id: userId },
          select: { view: true }
        }
      },
      orderBy: {
        created_at: 'asc' // Darslarni ketma-ketlikda chiqarish
      }
    });
  }





async remove(id: number, user: { id: number; role: Role }) {
    const homework = await this.prisma.homework.findUnique({
      where: { id },
      include: {
        lesson: {
          include: {
            section: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    if (!homework) {
      throw new NotFoundException(`Uy ishi #${id} topilmadi`);
    }

    const courseMentorId = homework.lesson.section.course.mentor_id;

    // Mentor faqat o'z kursidagi uy ishini o'chira oladi
    if (user.role === Role.MENTOR && courseMentorId !== user.id) {
      throw new ForbiddenException('Bu uy ishi sizga tegishli emas');
    }

    // Faylni Cloudinary dan o'chirish
    if (homework.file) {
      await this.cloudinary.deleteFile(homework.file);
    }

    return this.prisma.homework.delete({ where: { id } });
  }

  
}