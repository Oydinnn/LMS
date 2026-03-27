import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { Role } from '@prisma/client';
import { PrismaService } from 'src/core/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { UpdateUserDto } from './dto/update-user.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { RedisService } from 'src/redis/redis.service';
import { SmsService } from 'src/services/sms.service';
import { VerifyResetOtpDto } from './dto/verify-reset-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private readonly cloudinaryService: CloudinaryService,
    private redisService: RedisService,
    private smsService: SmsService
  ) {}



  // 🔒 PRIVATE method - token yaratish
private generateTokens(userId: number, phone: string, role: Role) {
  const payload = {
    sub: userId,
    phone: phone,
    role: role,
  };

  return {
    // ✅ Access token - QISQA muddat (15 daqiqa)
    accessToken: this.jwtService.sign(payload, { 
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: '15h'  // 15 daqiqa
    }),
    
    // ✅ Refresh token - UZOQ muddat (7 kun)
    refreshToken: this.jwtService.sign(payload, { 
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '7d'   // 7 kun
    }),
  };
}



  async register(dto: RegisterDto, imageFile?: Express.Multer.File) {
    try {
      // 1. Telefon tekshirish
      const existUser = await this.prisma.user.findFirst({
        where: { phone: dto.phone },
      });
      if (existUser) {
        throw new BadRequestException(
          "Bu telefon raqam allaqachon ro'yxatdan o'tgan",
        );
      }

      if (dto.password !== dto.confirmPassword) {
        throw new BadRequestException('Parollar mos kelmadi');
      }

      // ✅ 1-BOSQICH: Avval Cloudinary ga yuklash (DB dan tashqarida)
      let imageUrl: string | null = null;
      if (imageFile) {
        try {
          imageUrl = await this.cloudinaryService.uploadImage(imageFile);
        } catch (imageError) {
          console.error('❌ Rasm yuklashda xatolik:', imageError);
          // rasm yuklanmasa davom etamiz, null qoladi
        }
      }

      const hashedPassword = await bcrypt.hash(dto.password, 10);

      // ✅ 2-BOSQICH: Transaction — faqat DB operatsiyalari
      const finalUser = await this.prisma.$transaction(async (tx) => {
        // User yaratish
        const user = await tx.user.create({
          data: {
            phone: dto.phone,
            fullName: dto.fullName,
            password: hashedPassword,
            role: 'STUDENT', //"SUPERADMIN",//
            image: imageUrl, // ← bir martada yozamiz
          },
          select: {
            id: true,
            phone: true,
            fullName: true,
            role: true,
            image: true,
            created_at: true,
          },
        });

        // ✅ RefreshToken ni ham shu transactionda saqlash
        const tokens = this.generateTokens(user.id, user.phone, user.role);
        const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);

        // await tx.user.update({
        //   where: { id: user.id },
        //   data: { refreshToken: hashedRefreshToken },
        // });

        return { user, tokens };
      });

      return {
        success: true,
        message:
          imageFile && !imageUrl
            ? 'Foydalanuvchi yaratildi, lekin rasm yuklanmadi'
            : "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
        data: {
          user: finalUser.user,
          ...finalUser.tokens,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error('❌ Register xatolik:', error);
      throw new InternalServerErrorException(
        "Ro'yxatdan o'tishda xatolik yuz berdi: " + error.message,
      );
    }
  }

  async login(dto: LoginDto) {
    try {
      // 1. Userni topish
      const user = await this.prisma.user.findUnique({
        where: { phone: dto.phone },
      });

      // 2. Parolni tekshirish (User bo'lmasa ham bcrypt ishlatish tavsiya etiladi,
      // lekin oddiy holatda quyidagicha qoldirsa ham bo'ladi)
      let isPasswordValid = false;
      if (user) {
        isPasswordValid = await bcrypt.compare(dto.password, user.password);
      }

      // 3. Ikkala holat uchun ham bir xil xato xabarini berish (Xavfsizlik uchun)
      if (!user || !isPasswordValid) {
        throw new UnauthorizedException("Telefon raqam yoki parol noto'g'ri");
      }

      // 4. Token yaratish
      const tokens = this.generateTokens(user.id, user.phone, user.role);

      // 5. Parolni olib tashlash (Rest operatori bilan)
      const { password: _, ...userWithoutPassword } = user;

      return {
        success: true,
        message: 'Tizimga muvaffaqiyatli kirildi',
        data: {
          user: userWithoutPassword,
          tokens: tokens,
        },
      };
    } catch (error) {
      // Agar xato allaqachon NestJS xatosi bo'lsa (Unauthorized), uni shunday qaytaramiz
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      console.error('❌ Login xatolik:', error.message);
      throw new InternalServerErrorException(
        'Tizimga kirishda ichki xatolik yuz berdi',
      );
    }
  }






async refreshToken(refreshToken: string) {
  try {
    // 1. Refresh token ni tekshirish (REFRESH secret bilan)
    const payload = this.jwtService.verify(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET,
    });

    // 2. User ni topish
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // 3. ✅ Yangi tokenlar yaratish (generateTokens ni qayta ishlatish)
    const tokens = this.generateTokens(user.id, user.phone, user.role);

    return {
      success: true,
      data: tokens,  // yangi accessToken va refreshToken
    };
  } catch (error) {
    throw new UnauthorizedException('Invalid or expired refresh token');
  }
}



async forgotPassword(dto: ForgotPasswordDto) {
  // 1. User borligini tekshirish
  const user = await this.prisma.user.findUnique({
    where: { phone: dto.phone },
  });

  if (!user) {
    throw new BadRequestException('Bu telefon raqam bilan ro\'yxatdan o\'tgan foydalanuvchi topilmadi');
  }

  // 2. OTP yaratish
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // 3. Redis ga saqlash (10 daqiqa)
  await this.redisService.setWithTTL(`reset:${dto.phone}`, otp, 600);

  // 4. SMS yuborish
  // const message = `Assalomu alaykum! Parolni tiklash kodingiz: ${otp}. Kod 10 daqiqa amal qiladi.`;
  console.log(`📱 OTP for ${dto.phone}: ${otp}`);
  // await this.smsService.sendSMS(message, dto.phone);

  return {
    success: true,
    message: 'OTP code sent to your phone',
  };
}

async verifyResetOtp(dto: VerifyResetOtpDto) {
  // 1. OTP ni tekshirish
  const storedOtp = await this.redisService.get(`reset:${dto.phone}`);
  
  if (!storedOtp) {
    throw new BadRequestException('OTP code expired or not found');
  }
  
  if (storedOtp !== dto.otp) {
    throw new BadRequestException('Invalid OTP code');
  }

  // 2. Reset token yaratish (10 daqiqa)
  const resetToken = this.jwtService.sign(
    { phone: dto.phone, purpose: 'reset-password' },
    { secret: process.env.JWT_RESET_SECRET, expiresIn: '10m' }
  );

  // 3. OTP ni o'chirish
  await this.redisService.del(`reset:${dto.phone}`);

  return {
    success: true,
    message: 'OTP verified successfully',
    data: { resetToken },
  };
}

async resetPassword(dto: ResetPasswordDto) {
  // 1. Reset token ni tekshirish
  try {
    const payload = this.jwtService.verify(dto.resetToken, {
      secret: process.env.JWT_RESET_SECRET,
    });

    if (payload.purpose !== 'reset-password' || payload.phone !== dto.phone) {
      throw new Error();
    }
  } catch (error) {
    throw new BadRequestException('Invalid or expired reset token');
  }

  // 2. Parol tekshirish
  if (dto.newPassword !== dto.confirmPassword) {
    throw new BadRequestException('Passwords do not match');
  }

  // 3. Parolni hash qilish
  const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

  // 4. Yangi parolni saqlash
  await this.prisma.user.update({
    where: { phone: dto.phone },
    data: { password: hashedPassword },
  });

  return {
    success: true,
    message: 'Password reset successfully',
  };
}
}
