import { Module } from '@nestjs/common';
import { HomeworkService } from './homework.service';
import { HomeworkController } from './homework.controller';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Module({
  providers: [HomeworkService, CloudinaryService],
  controllers: [HomeworkController]
})
export class HomeworkModule {}
