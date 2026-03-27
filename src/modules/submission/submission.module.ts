import { Module } from '@nestjs/common';
import { SubmissionService } from './submission.service';
import { SubmissionController } from './submission.controller';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';

@Module({
  providers: [SubmissionService, CloudinaryService],
  controllers: [SubmissionController]
})
export class SubmissionModule {}
