import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSectionDto } from './dto/create-section.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';

@Injectable()
export class SectionService {
  constructor(private prisma: PrismaService) {}

  // 1. Yangi bo'lim yaratish (Mentor/Admin uchun)
  async create(dto: CreateSectionDto) {
    return this.prisma.sectionLesson.create({
      data: {
        name: dto.name,
        course_id: dto.course_id,
      },
    });
  }

  // 2. Oddiy olish (Admin/Mentor hamma narsani ochiq ko'rishi uchun)
  async findByCourse(courseId: string) {
    return this.prisma.sectionLesson.findMany({
      where: { course_id: courseId },
      include: {
        lessons: true,
      },
      orderBy: { created_at: 'asc' }, // id o'rniga created_at bo'yicha tartiblash aniqroq
    });
  }

  // 3. YANGI: Student uchun qulflanganlik holati bilan olish
  async findByCourseWithStatus(courseId: string, userId: number) {
    const sections = await this.prisma.sectionLesson.findMany({
      where: { course_id: courseId },
      include: {
        lessons: { select: { id: true, name: true } },
        exams: { select: { id: true } }
      },
      orderBy: { created_at: 'asc' }
    });

    return await Promise.all(
      sections.map(async (section, index) => {
        // Birinchi bo'lim har doim ochiq
        if (index === 0) return { ...section, isLocked: false };

        const previousSection = sections[index - 1];

        // Tekshiruvlar: darslar soni va ko'rilgan darslar
        const totalLessons = await this.prisma.lesson.count({
          where: { section_id: previousSection.id }
        });
        const viewedLessons = await this.prisma.lessonView.count({
          where: {
            user_id: userId,
            view: true,
            lesson: { section_id: previousSection.id }
          }
        });

        // Imtihon tekshiruvi (faqat imtihon mavjud bo'lsa)
        const hasPrevExam = await this.prisma.exam.count({
          where: { section_lesson_id: previousSection.id }
        });
        
        let examPassed = true; 
        if (hasPrevExam > 0) {
          const result = await this.prisma.examResult.findFirst({
            where: {
              user_id: userId,
              section_lesson_id: previousSection.id,
              passed: true
            }
          });
          examPassed = !!result;
        }

        return {
          ...section,
          isLocked: !(viewedLessons === totalLessons && examPassed)
        };
      })
    );
  }

  // 4. Bo'limni o'chirish
  async remove(id: number) {
    const section = await this.prisma.sectionLesson.findUnique({ where: { id } });
    if (!section) throw new NotFoundException('Bo\'lim topilmadi');
    return this.prisma.sectionLesson.delete({ where: { id } });
  }
}