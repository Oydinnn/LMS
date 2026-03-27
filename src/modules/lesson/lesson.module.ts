import { Module } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { LessonController } from './lesson.controller';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { PrismaModule } from 'src/core/prisma/prisma.module';

@Module({
  imports:[PrismaModule],
  providers: [LessonService, CloudinaryService],
  controllers: [LessonController ]
})
export class LessonModule {}
