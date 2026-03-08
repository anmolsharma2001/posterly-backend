import {
  Controller, Post, Get, Param, Query, UnauthorizedException,
  UploadedFile, UseInterceptors, Res, StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { ImagesService } from './images.service';
import { Response } from 'express';
import * as fs from 'fs';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads'),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          cb(null, `${uuidv4()}${ext}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
        if (allowed.includes(extname(file.originalname).toLowerCase())) {
          cb(null, true);
        } else {
          cb(new Error('Only JPG, PNG, and WebP images are allowed'), false);
        }
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @Query('token') token: string,
  ) {
    if (!token) throw new UnauthorizedException('No token provided');
    return this.imagesService.saveImage(file, token);
  }

  @Get('download/:employeeId')
  async downloadImage(@Param('employeeId') employeeId: string, @Res() res: Response) {
    const filepath = await this.imagesService.getImagePath(employeeId);
    return res.download(filepath);
  }

  @Post('upload-poster/:employeeId/:occasion')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads'),
        filename: (_req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          cb(null, `poster-${uuidv4()}${ext}`);
        },
      }),
      limits: { fileSize: 15 * 1024 * 1024 }, // 15MB for final posters
      fileFilter: (_req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
        if (allowed.includes(extname(file.originalname).toLowerCase())) {
          cb(null, true);
        } else {
          cb(new Error('Only JPG, PNG, WebP, and PDF are allowed'), false);
        }
      },
    }),
  )
  async uploadFinalPoster(
    @Param('employeeId') employeeId: string,
    @Param('occasion') occasion: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.imagesService.savePoster(employeeId, occasion, file);
  }
}
