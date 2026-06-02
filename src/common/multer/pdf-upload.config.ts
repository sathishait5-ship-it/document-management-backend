import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { Request } from 'express';

export const multerOptions = {
  storage: diskStorage({
    destination: './uploads',

    filename: (
      req: Request,
      file: Express.Multer.File,
      callback: (error: Error | null, filename: string) => void,
    ): void => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);

      callback(null, `${uniqueSuffix}${extname(file.originalname)}`);
    },
  }),

  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },

  fileFilter: (
    req: Request,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ): void => {
    if (file.mimetype !== 'application/pdf') {
      callback(new BadRequestException('Only PDF files are allowed'), false);
      return;
    }

    callback(null, true);
  },
};
