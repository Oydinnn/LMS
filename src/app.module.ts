import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from './core/prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { AuthService } from './modules/auth/auth.service';
import { AuthController } from './modules/auth/auth.controller';
import { AuthModule } from './modules/auth/auth.module';
import { CloudinaryModule } from 'nestjs-cloudinary';
import { MentorsModule } from './modules/mentors/mentors.module';
import { CategoryModule } from './modules/category/category.module';
import { CourseModule } from './modules/course/course.module';
import { SectionModule } from './modules/section/section.module';
import { LessonModule } from './modules/lesson/lesson.module';
import { LessonFileModule } from './modules/lesson-file/lesson-file.module';
import { HomeworkModule } from './modules/homework/homework.module';
import { SubmissionModule } from './modules/submission/submission.module';
import { ExamModule } from './modules/exam/exam.module';
import { PurchaseModule } from './modules/purchase/purchase.module';
import { RedisModule } from '@nestjs-modules/ioredis';
import { VerificationModule } from './verification/verification.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CloudinaryModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        isGlobal: true,
        cloud_name: configService.get<string>('CLOUD_NAME'),
        api_key: configService.get<string>('CLOUDINARY_API_KEY'),
        api_secret: configService.get<string>('CLOUDINARY_API_SECRET'),
      }),
    }),
    VerificationModule,
    PrismaModule,
    AuthModule,
    UsersModule,
    MentorsModule,
    CategoryModule,
    CourseModule,
    SectionModule,
    LessonModule,
    LessonFileModule,
    HomeworkModule,
    SubmissionModule,
    ExamModule,
    PurchaseModule,
    RedisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
