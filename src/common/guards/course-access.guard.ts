import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class CourseAccessGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const lessonId = request.params.id; // URL: /lesson/:id

    // 1. Avtorizatsiya tekshiruvi
    if (!user || !user.sub) {
      throw new ForbiddenException("Tizimga kirishingiz shart");
    }

    // 2. Adminlar uchun barcha eshiklar ochiq
    if (user.role === 'ADMIN' || user.role === 'SUPERADMIN') return true;

    // 3. Dars va uning iyerarxiyasini bazadan olish
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: {
              include: {
                sections: { orderBy: { created_at: 'asc' } } // Bo'limlar tartibi muhim
              }
            }
          }
        }
      }
    });

    if (!lesson || !lesson.section || !lesson.section.course) {
      throw new NotFoundException("Dars yoki kurs topilmadi");
    }

    const courseId = lesson.section.course.id;
    const mentorId = lesson.section.course.mentor_id;

    // 4. Mentor (Kurs muallifi) o'z darslarini cheksiz ko'ra oladi
    if (user.sub === mentorId) return true;

    // 5. Kurs sotib olinganini tekshirish
    const purchase = await this.prisma.purchasedCourse.findUnique({
      where: {
        course_id_user_id: {
          course_id: courseId,
          user_id: user.sub,
        },
      },
    });

    if (!purchase) {
      throw new ForbiddenException("Ushbu darsni ko'rish uchun kursni sotib olishingiz kerak");
    }

    // --- SECTION LOCK LOGIC: Bo'limlar ketma-ketligini tekshirish ---
    
    const sections = lesson.section.course.sections;
    const currentSectionIndex = sections.findIndex(s => s.id === lesson.section_id);

    // Agar bu kursning 1-bo'limi bo'lmasa, oldingi bo'lim natijalarini tekshiramiz
    if (currentSectionIndex > 0) {
      const previousSection = sections[currentSectionIndex - 1];

      // a) Oldingi bo'limdagi jami darslar soni
      const totalLessonsInPrev = await this.prisma.lesson.count({
        where: { section_id: previousSection.id }
      });

      // b) Talaba ko'rgan darslar soni
      const viewedLessonsInPrev = await this.prisma.lessonView.count({
        where: {
          user_id: user.sub,
          view: true,
          lesson: { section_id: previousSection.id }
        }
      });

      // c) Oldingi bo'limda imtihon bormi va undan o'tilganmi?
      const hasExam = await this.prisma.exam.count({
        where: { section_lesson_id: previousSection.id }
      });

      const examPassed = await this.prisma.examResult.findFirst({
        where: {
          user_id: user.sub,
          section_lesson_id: previousSection.id,
          passed: true
        }
      });

      // Shart 1: Barcha darslar ko'rilgan bo'lishi kerak
      if (viewedLessonsInPrev < totalLessonsInPrev) {
        throw new ForbiddenException(
          `Avvalgi bo'lim (${previousSection.name}) darslarini to'liq ko'rib chiqishingiz kerak!`
        );
      }

      // Shart 2: Agar imtihon bo'lsa, undan o'tgan bo'lishi kerak
      if (hasExam > 0 && !examPassed) {
        throw new ForbiddenException(
          `Keyingi bo'limga o'tish uchun "${previousSection.name}" bo'limi imtihonidan o'tishingiz shart!`
        );
      }
    }

    // Hamma shartlar bajarildi
    return true;
  }
}