// src/mentor/dto/create-mentor.dto.ts
import { ApiProperty} from '@nestjs/swagger';
import { 
  IsNotEmpty, 
  IsNumber, 
  IsString, 
  IsPhoneNumber, 
  Min, 
  MaxLength 
} from 'class-validator';

export class CreateMentorDto {
  // --- Foydalanuvchi (User) ma'lumotlari ---
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: "Ism-familiya kiritilishi shart" })
  fullName: string;

  @ApiProperty()
  @IsPhoneNumber('UZ', { message: "Telefon raqami noto'g'ri (+998XXXXXXXXX ko'rinishida bo'lsin)" })
  @IsNotEmpty()
  phone: string;

  // --- MentorProfile ma'lumotlari ---
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: "Mentor haqida ma'lumot bo'lishi shart" })
  @MaxLength(1000, { message: "Ma'lumot juda uzun (max 1000 belgi)" })
  about: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: "Kasbi/Mutaxassisligi kiritilishi shart" })
  job: string;

  @ApiProperty()
  @IsNumber({}, { message: "Tajriba raqam ko'rinishida bo'lishi kerak" })
  @Min(0, { message: "Tajriba manfiy bo'lishi mumkin emas" })
  experience: number;

}