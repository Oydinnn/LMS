// mentor.service.ts
import { Injectable, ConflictException, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/core/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateMentorDto } from './dto/create-mentor.dto';
import { UpdateMentorDto } from './dto/update-mentor-dto';

@Injectable()
export class MentorsService {
  constructor(private prisma: PrismaService) {}

  async createMentorByAdmin(dto: CreateMentorDto) {
    // 1. Telefon raqami band emasligini tekshirish
    const existing = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
    });
    if (existing) throw new ConflictException('Bu telefon raqami band!');

    // 2. parol yaratish va hash qilish
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // 3. Tranzaksiya boshlash
    return await this.prisma.$transaction(async (tx) => {
      // A. User yaratish
      const user = await tx.user.create({
        data: {
          fullName: dto.fullName,
          phone: dto.phone,
          password: hashedPassword,
          role: 'MENTOR', // Roli qat'iy Mentor bo'ladi
        },
      });

      // B. MentorProfile yaratish va Userga bog'lash
      const profile = await tx.mentorProfile.create({
        data: {
          userId: user.id,
          about: dto.about,
          job: dto.job,
          experience: dto.experience
        },
      });

      // Admin uchun login ma'lumotlarini qaytarish
      return {
        message: 'Mentor muvaffaqiyatli yaratildi',
        phone: user.phone,
        password: tempPassword,
      };
    });
  }


  async getAll(){
    const mentors = await this.prisma.mentorProfile.findMany({
      select:{
        user:{
          select:{
            id:true,
            fullName: true,
            phone: true
          }
        },
        id: true,
        about: true,
        job: true,
        experience: true,
        telegram: true,
        instagram: true,
        linkedin: true,
        facebook: true,
        github: true,
        website:true
      }
    })
    return{
      mentors
    }
  }

// mentor update - faqat o'z profilini tahrirlash
async updateMentor(userId: number, dto: UpdateMentorDto) {
  // Foydalanuvchini tekshirish
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
    include: { mentorProfile: true }
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  if (user.role !== 'MENTOR') {
    throw new ForbiddenException('faqat mentor uzining profilini update qiloladi');
  }

  if (!user.mentorProfile) {
    throw new BadRequestException('Mentor profile not found. Please contact admin.');
  }

  // Faqat ijtimoiy tarmoqlarni update qilish
  const updatedProfile = await this.prisma.mentorProfile.update({
    where: { userId: userId },
    data: {
      telegram: dto?.telegram,
      instagram: dto?.instagram,
      linkedin: dto?.linkedin,
      facebook: dto?.facebook,
      github: dto?.github,
      website: dto?.website,
    }
  });

  return {
    success: true,
    message: 'Social profiles updated successfully',
    data: updatedProfile
  };
}




 // mentor delete
async deleteMentor(id: number) {
  // 1. Faqat Userni o'chiramiz, MentorProfile o'zi o'chib ketadi
  await this.prisma.user.delete({
    where: { id }
  });

  return {
    message: "Mentor va uning profili muvaffaqiyatli o'chirildi" 
  };
}

}
