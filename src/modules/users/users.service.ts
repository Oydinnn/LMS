import { ConflictException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import bcrypt from "bcrypt"
import { PrismaService } from 'src/core/prisma/prisma.service';
import { PaginationDto } from '../auth/dto/pagination.dto';
import { UpdateUserDto } from '../auth/dto/update-user.dto';
import * as crypto from 'crypto';
import { RegisterMentorDto } from './dto/register.mentor.dto';
import { CreateAdminDto } from './dto/create.admin.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';


@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ){}



  async getAllAdmins(){
    const admins = await this.prisma.user.findMany({
      where: {
        role: Role.ADMIN
      },
      select: {
        id: true,
        fullName: true, 
        phone: true,
        image: true,
        role: true
      }
    })
    return {
      success: true,
      data: admins
    }
  }



  async getAllUsers(pagination: PaginationDto){
    const { page = 1, limit = 10} = pagination
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true, 
        phone: true,
        image: true,
        role: true
      },
      skip: (page -1) * limit,
      take: limit
    })
    return {
      success: true,
      data: users
    }
  }



  async create(dto: CreateAdminDto){
    console.log(dto);

    const exists = await this.prisma.user.findUnique({
      where:
          {phone: dto.phone},
    })
    
    if(exists) throw new ConflictException()
    const hashPass = await bcrypt.hash(dto.password, 10)
    const admin = await this.prisma.user.create({
      data: {
          phone: dto.phone,
          fullName: dto.full_name,
          password: hashPass,
          role: 'ADMIN',
        },
        select: {
          id: true,
          phone: true,
          fullName: true,
          role: true,
          created_at: true,
        },
    })

    return{
      phone: admin.phone,
      password: dto.password
    }
  }






    async getMe(sub: number) {
      // console.log(sub);
  
      const user = await this.prisma.user.findUnique({
        where: { id: sub },
        select: {
          id: true,
          fullName: true,
          phone: true,
          role: true,
          image: true,
          created_at: true,
         
        },
      });
  
      if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
  
      // 2. Agar roli MENTOR bo'lsa, profil yaratish
      let profile: any;
      if (user.role === 'MENTOR') {
        profile = await this.prisma.mentorProfile.findUnique({
          where: { userId: user.id },
          select: {
            userId: true,
            about: true,
            job: true,
            experience: true,
          },
        });
      }
  
      // 3. Hammasini bitta obyekt qilib qaytarish
      return {
        ...user,
        mentorProfile: profile,
      };
    }
  
  
    async updateMe(
      id: number,
      payload: UpdateUserDto,
      file?: Express.Multer.File,
    ) {
      try {
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
  
        let imageUrl = user.image;
  
        if (file) {
          // 1. Agar foydalanuvchida eski rasm bo'lsa, uni o'chiramiz
          if (user.image && user.image.includes('cloudinary')) {
            const oldPublicId = this.extractPublicId(user.image);
            if (oldPublicId) {
              // Cloudinary-dan o'chirish
              await this.cloudinaryService.deleteImage(oldPublicId);
            }
          }
  
          // 2. Yangi rasmni yuklaymiz
          // Eslatma: CloudinaryService-da faqat string (URL) qaytishini tekshiring
          imageUrl = await this.cloudinaryService.uploadImage(file);
        }
  
        // 3. Bazani yangilash
        const updatedUser = await this.prisma.user.update({
          where: { id },
          data: {
            ...payload,
            image: imageUrl,
          },
        });
  
        const { password, ...result } = updatedUser;
        return {
          success: true,
          message: "Profil ma'lumotlari yangilandi",
          data: result,
        };
      } catch (error) {
        if (error instanceof HttpException) throw error;
        console.error('UpdateMe Error:', error);
        throw new InternalServerErrorException('Yangilashda xatolik yuz berdi');
      }
    }





  async update(id: number, payload: UpdateUserDto) {
  const user = await this.prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new NotFoundException('user topilmadi');
  }

  return this.prisma.user.update({
    where: { id },
    data: {
      ...payload,
    },
  });
  }



  async deleteAdmin(id: number) {

  const admin = await this.prisma.user.findUnique({
    where: { id },
  });

  if (!admin) {
    throw new NotFoundException('Admin topilmadi');
  }

  await this.prisma.user.delete({
    where: { id },
  });

  return {
    success: true,
    message: 'deleted'
  }
}



async deleteUser(id: number) {

  const user = await this.prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new NotFoundException('User topilmadi');
  }

  await this.prisma.user.delete({
    where: { id },
  });

  return {
    success: true,
    message: 'deleted'
  }
}




  private extractPublicId(url: string): string | null {
    if (!url) return null;
    // URLni '/' bo'yicha bo'lamiz
    const parts = url.split('/');
    // 'upload' so'zidan keyin 2-chi indeksdan boshlab oxirigacha bo'lgan qismni olamiz
    // Bu 'image/wrf4vs4d84u9y5ccczwi.jpg' qismini beradi
    const uploadIndex = parts.findIndex((p) => p === 'upload');
    if (uploadIndex === -1) return null;

    const publicIdWithExt = parts.slice(uploadIndex + 2).join('/');
    // Oxiridagi .jpg yoki .png ni olib tashlaymiz
    return publicIdWithExt.split('.')[0];
  }

}
