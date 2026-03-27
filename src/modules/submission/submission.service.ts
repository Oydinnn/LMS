import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { UpdateSubmissionDto } from './dto/update-submission.dto';

@Injectable()
export class SubmissionService {
  constructor(private prisma: PrismaService) {}

async create(data: any) {
  const fileUrl = data.file;
  
  if (!fileUrl) {
    throw new BadRequestException("Foydalanuvchi javob fayli (file) topilmadi!");
  }

  return this.prisma.homeworkSubmission.create({
    data: {
      homework_id: Number(data.homework_id),
      user_id: Number(data.user_id),
      file: String(fileUrl), 
      text: data.text || null,
      status: 'PENDING',
    },
  });
}

  async findByHomework(homeworkId: number) {
    return this.prisma.homeworkSubmission.findMany({
      where: { homework_id: homeworkId },
      include: {
        user: {
          select: { id: true, fullName: true, phone: true }
        },
      },
      orderBy: { created_at: 'desc' }
    });
  }


  async findByStudent(studentId: number) {
    return this.prisma.homeworkSubmission.findMany({
      where: { user_id: studentId },
      include: {
        homework: {
          select: {
            task: true,
            lesson: { select: { name: true } }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });
  }



  async update(id: number, dto: UpdateSubmissionDto) {
    // 1. Avval bunday submission borligini tekshiramiz
    const submission = await this.prisma.homeworkSubmission.findUnique({
      where: { id },
    });

    if (!submission) {
      throw new NotFoundException('Topshirilgan vazifa topilmadi');
    }

    // 2. Ma'lumotlarni yangilaymiz
    return this.prisma.homeworkSubmission.update({
      where: { id },
      data: {
        status: dto.status,
        reason: dto.reason,
        text: dto.text,
        // Agar talaba faylni qayta yuklagan bo'lsa (file string bo'lib kelsa)
        file: dto.file ? String(dto.file) : undefined, 
      },
    });
  }
}