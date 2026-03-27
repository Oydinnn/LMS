import { Module } from '@nestjs/common';
import { LessonFileService } from './lesson-file.service';
import { LessonFileController } from './lesson-file.controller';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Module({
  providers: [LessonFileService, CloudinaryService],
  controllers: [LessonFileController]
})
export class LessonFileModule {}
