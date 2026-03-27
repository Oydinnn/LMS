import { ApiProperty } from "@nestjs/swagger"
import { IsNotEmpty, IsString, MinLength } from "class-validator"

export class CreateAdminDto {
  @ApiProperty({ example: "Admin User", description: "Adminning to'liq ismi" })
  @IsString()
  @IsNotEmpty({ message: "Full name is required" })
  full_name: string

  @ApiProperty({ example: "password123", description: "Admin paroli", minLength: 6 })
  @IsString()
  @IsNotEmpty({ message: "Password is required" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  password: string

  @ApiProperty({ example: "+998991234567", description: "Telefon raqam" })
  @IsString()
  @IsNotEmpty({ message: "Phone number is required" })
  phone: string
}