import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({
  transform: true, // DTO-dagi Transform va tiplarni o'zgartirish uchun SHART
  whitelist: true,// DTOda yo'q ortiqcha maydonlarni o'chirib tashlaydi
  // forbidNonWhitelisted: true,// Ortiqcha maydon bo'lsa xato qaytaradi
}));
  app.setGlobalPrefix("api/v1")

  const config = new DocumentBuilder()
  .setTitle("LMSs")
  .addBearerAuth()
  .build()
  
  const documentFactory = () => SwaggerModule.createDocument(app, config)
  SwaggerModule.setup("swagger", app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true,
    }
  })
  await app.listen(process.env.PORT ?? 7000);
}
bootstrap();
