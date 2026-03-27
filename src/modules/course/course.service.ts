import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCourseDto } from './dto/create-course.dto';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCourseDto) {
    return this.prisma.course.create({
      data: {
        name: dto.name,
        about: dto.about,
        price: dto.price,
        banner: dto.banner,
        intro_video: dto.intro_video,
        level: dto.level,
        category_id: dto.category_id,
        mentor_id: dto.mentor_id,
      },
    });
  }

  async findAll(userRole: string) {
    try {
      if(userRole === Role.ADMIN || userRole === Role.SUPERADMIN){
        return this.prisma.course.findMany({
          include: {
            category: { select: { name: true } },
            mentor: { select: { fullName: true, phone: true } },
            _count: { select: { sections: true, assigned_students: true } }
          },
        });
      }else{
        return this.prisma.course.findMany({
          where:{
            published: true
          },
          include: {
            category: { select: { name: true } },
            mentor: { select: { fullName: true, phone: true } },
            _count: { select: { sections: true, assigned_students: true } }
          },
        });
      }
    } catch (error) {
      throw error
    }
  }


  async findOne(courseId: string, userId: number) {
    // 1. Kursni asosiy ma'lumotlari bilan qidiramiz
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        category: { select: { name: true } },
        mentor: { select: { fullName: true, image: true } },
        sections: {
          include: {
            lessons: {
              select: { 
                id: true, 
                name: true, 
                about: true,
                // Videoni hozircha chiqarmaymiz
              }
            }
          }
        }
      }
    });

    if (!course) {
      throw new NotFoundException("Kurs topilmadi");
    }

    // 2. Foydalanuvchi bu kursni sotib olganmi?
    const isPurchased = await this.prisma.purchasedCourse.findUnique({
      where: {
        course_id_user_id: {
          course_id: courseId,
          user_id: userId
        }
      }
    });

    // 3. Foydalanuvchi Admin yoki Mentor (kurs egasi) ekanini tekshirish
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const hasFullAccess = 
      isPurchased || 
      user?.role === 'ADMIN' || 
      user?.role === 'SUPERADMIN' || 
      course.mentor_id === userId;

    // 4. Agar to'liq ruxsati bo'lsa, videolarni ham qo'shib qaytaramiz
    if (hasFullAccess) {
      const courseWithVideos = await this.prisma.course.findUnique({
        where: { id: courseId },
        include: {
          sections: {
            include: {
              lessons: {
                include: { files: true } // Endi video va fayllar ham bor
              }
            }
          }
        }
      });
      return { ...courseWithVideos, isPurchased: true };
    }

    // 5. Ruxsati bo'lmasa, cheklangan ma'lumot qaytaramiz
    return { 
      ...course, 
      isPurchased: false, 
      message: "Videolarni ko'rish uchun kursni sotib oling" 
    };
  }

  async update(id: string) {
    try {
      const course = await this.prisma.course.findFirst({ 
      where: { id } });

      if (!course) throw new NotFoundException('Course topilmadi');

      const updatedCourse = await this.prisma.course.update({
          where: { id },
          data: {
            published: true
          },
        });

      return {
        success: true,
        message: "Course published true",
        data: updatedCourse
      };
    } catch (error) {
      throw error
    }

  }

  async remove(id: string) {
    return this.prisma.course.delete({ where: { id } });
  }


  async purchase(courseId: string, userId: number, dto: any) {
  // 1. Avval bu kurs borligini tekshiramiz
  const course = await this.prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new NotFoundException('Kurs topilmadi');

  // 2. Talaba allaqachon sotib olganmi?
  const alreadyPurchased = await this.prisma.purchasedCourse.findUnique({
    where: { course_id_user_id: { course_id: courseId, user_id: userId } }
  });
  if (alreadyPurchased) throw new BadRequestException('Siz bu kursni allaqachon sotib olgansiz');

  // 3. Sotib olish jarayoni (Hozircha oddiy yozish, keyinchalik to'lov tizimi ulanadi)
  return this.prisma.purchasedCourse.create({
    data: {
      course_id: courseId,
      user_id: userId,
      amount: course.price,
      paid_via: dto.paid_via || 'PAYME', // Enum: PAYME, CLICK, CASH
    }
  });
}


async findMyPurchasedCourses(userId: number) {
  console.log(userId);

  return this.prisma.purchasedCourse.findMany({
    where: { user_id: userId },
    include: {
      course: {
        include: {
          category: { select: { name: true } },
          mentor: { select: { fullName: true } },
          _count: { select: { sections: true } }
        }
      }
    }
  });
}

}