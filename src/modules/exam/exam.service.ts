import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { CreateExamDto } from './dto/create-exam.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { SubmitExamDto } from './dto/submit-exam.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ExamService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateExamDto) {
    return this.prisma.exam.create({
      data: dto,
    });
  }

  async findBySection(sectionId: number) {
    return this.prisma.exam.findMany({
      where: { section_lesson_id: sectionId },
      // Xavfsizlik uchun talabaga to'g'ri javobni (answer) qaytarmaymiz
      select: {
        id: true,
        question: true,
        variantA: true,
        variantB: true,
        variantC: true,
        variantD: true,
      },
    });
  }

  async submitExam(userId: number, dto: SubmitExamDto) {
    const { section_lesson_id, answers } = dto;

    // 1. SHART: Barcha darslar ko'rilganmi?
    const totalLessons = await this.prisma.lesson.count({
      where: { section_id: section_lesson_id },
    });

    const viewedLessons = await this.prisma.lessonView.count({
      where: {
        user_id: userId,
        lesson: { section_id: section_lesson_id },
        view: true,
      },
    });

    if (viewedLessons < totalLessons) {
      throw new ForbiddenException(
        "Imtihon topshirishdan oldin barcha darslarni ko'rib chiqishingiz kerak!",
      );
    }

    // 2. SHART: Uy vazifalari 'APPROVED' bo'lganmi?
    const totalHomeworks = await this.prisma.lesson.count({
      where: {
        section_id: section_lesson_id,
        homework: {
          isNot: null,
        }, // Faqat vazifasi bor darslarni sanaymiz
      },
    });

    const approvedHomeworks = await this.prisma.homeworkSubmission.count({
      where: {
        user_id: userId,
        status: 'APPROVED', // Faqat qabul qilinganlari
        // Zanjir: Submission -> Homework -> Lesson -> section_id
        homework: {
          lesson: {
            section_id: section_lesson_id,
          },
        },
      },
    });

    if (approvedHomeworks < totalHomeworks) {
      throw new ForbiddenException(
        "Barcha uy vazifalaringiz 'APPROVED' bo'lishi shart!",
      );
    }

    // 3. Imtihon savollarini olish
    const originalExams = await this.prisma.exam.findMany({
      where: { section_lesson_id },
    });

    if (originalExams.length === 0) {
      throw new BadRequestException("Bu bo'limda imtihon mavjud emas");
    }

    // 4. Javoblarni tekshirish
    let corrects = 0;
    let wrongs = 0;
    const studentResponses: Prisma.StudentExamQuestionCreateManyInput[] = [];

    for (const exam of originalExams) {
      const userAnswer = answers.find((a) => a.exam_id === exam.id);
      const isCorrect = userAnswer?.student_answer === exam.answer;

      if (isCorrect) corrects++;
      else wrongs++;

      studentResponses.push({
        user_id: userId,
        exam_id: exam.id,
        section_lesson_id,
        student_answer: userAnswer?.student_answer || 'variantA', // Default variant agar belgilamagan bo'lsa
        is_correct: isCorrect,
      });
    }

    const totalQuestions = originalExams.length;
    const passed = corrects / totalQuestions >= 0.7; // 70% dan o'tsa o'tdi deb hisoblaymiz

    // 5. Natijalarni tranzaksiyada saqlash
    return this.prisma.$transaction(async (tx) => {
      // Avvalgi urinishlarni o'chirib yuborish (ixtiyoriy, agar faqat oxirgi natija kerak bo'lsa)
      await tx.studentExamQuestion.deleteMany({
        where: { user_id: userId, section_lesson_id },
      });

      await tx.studentExamQuestion.createMany({ data: studentResponses });

      return tx.examResult.upsert({
        where: {
          user_id_section_lesson_id: {
            user_id: userId,
            section_lesson_id,
          },
        },
        update: { corrects, wrongs, passed },
        create: {
          user_id: userId,
          section_lesson_id,
          corrects,
          wrongs,
          passed,
        },
      });
    });
  }
}
