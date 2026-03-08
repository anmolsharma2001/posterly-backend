// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { NestExpressApplication } from '@nestjs/platform-express';
// import { join } from 'path';
// import * as fs from 'fs';

// async function bootstrap() {
//   const app = await NestFactory.create<NestExpressApplication>(AppModule);

//   // Ensure uploads directory exists
//   const uploadsDir = join(process.cwd(), 'uploads');
//   if (!fs.existsSync(uploadsDir)) {
//     fs.mkdirSync(uploadsDir, { recursive: true });
//   }

//   app.enableCors({
//     origin: process.env.FRONTEND_URL || 'http://localhost:5173',
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
//   });

//   app.setGlobalPrefix('api');

//   // Serve static files from uploads folder
//   app.useStaticAssets(uploadsDir, { prefix: '/api/images' });

//   const port = process.env.PORT || 3001;
//   await app.listen(port);
//   console.log(`🚀 Backend running at http://localhost:${port}`);
// }
// bootstrap();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Ensure uploads directory exists
  const uploadsDir = join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.setGlobalPrefix('api');

  // Serve static files from uploads folder
  app.useStaticAssets(uploadsDir, { prefix: '/api/images' });

  const port = process.env.PORT || 3001;

  // ✅ Bind to 0.0.0.0 for Render
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Backend running at http://localhost:${port}`);
}
bootstrap();