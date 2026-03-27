import {
  IsString,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
  Matches,
  ValidationArguments,
  ValidationOptions,
  registerDecorator,
} from 'class-validator';
import { Role } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ✅ Custom @Match() decorator
function Match(property: string, validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'match',
      target: object.constructor,
      propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const [relatedPropertyName] = args.constraints as string[];
          const relatedValue = (args.object as Record<string, unknown>)[
            relatedPropertyName
          ];
          return value === relatedValue;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must match ${args.constraints[0]}`;
        },
      },
    });
  };
}

export class RegisterDto {
  @ApiProperty({ example: '+998901234567' })
  @IsString()
  @Matches(/^\+998[0-9]{9}$/, {
    message: "Telefon raqam +998XXXXXXXXX formatida bo'lishi kerak",
  })
  phone: string;

  @ApiProperty()
  @IsString()
  // @MinLength(2, { message: 'Full name must be at least 2 characters' })
  // @MaxLength(50)
  fullName: string;

  @ApiProperty({ example: 'password123', minLength: 6, maxLength: 20 })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(20, { message: 'Password cannot exceed 20 characters' })
  password: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  @Match('password', { message: 'Parollar mos kelmadi' })
  confirmPassword: string;

 @ApiPropertyOptional({ enum: Role, default: Role.STUDENT })
  @IsEnum(Role, { message: "Role STUDENT, TEACHER yoki ADMIN bo'lishi kerak" })
  @IsOptional()
  role?: Role;

  @ApiPropertyOptional({ type: 'string', format: 'binary' })
  @IsOptional() 
  image?: any;

}
