import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const config = new DocumentBuilder()
    .setTitle('DIGI-CIM BACKEND')
    .setDescription('DIGI-CIM BACKEND API')
    .setVersion('1.0')
    .addBearerAuth() // si tu utilises une authentification JWT par exemple
    .build();

  const document = SwaggerModule.createDocument(app, config);
  const PORT = `${process.env.PORT}`;
  SwaggerModule.setup('api', app, document);
  await app.listen(PORT);

  console.log(`l'application tourne sur le port :${PORT}`);
  console.log(`lien du swagger : http://localhost:${PORT}/api`);
}
bootstrap();
