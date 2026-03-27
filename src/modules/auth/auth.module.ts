import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { PrismaModule } from 'src/core/prisma/prisma.module';
import { RedisService } from 'src/redis/redis.service';
import { VerificationModule } from '../../verification/verification.module';
import { SmsModule } from 'src/services/sms.module';

@Module({
  imports: [
    VerificationModule,
    ConfigModule,
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15h' },
      }),
    }),
    PrismaModule,
    CloudinaryModule,
    SmsModule
  ],
  controllers: [AuthController],
  providers: [AuthService, RedisService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
