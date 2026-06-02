import {
  Controller,
  Post,
  Get,
  Param,
  UploadedFile,
  UseInterceptors,
  Res,
  Query,
  BadRequestException,
  Delete,
  Patch,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import * as fs from 'fs';

import { DocumentService } from './document.service';
import { multerOptions } from '../common/multer/pdf-upload.config';

@Controller()
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('uploadDocument')
  @UseInterceptors(FileInterceptor('file', multerOptions))
  uploadDocument(
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('PDF file is required');
    }

    return this.documentService.upload(file);
  }

  @Get('documents')
  getDocuments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    const pageNumber = Math.max(Number(page) || 1, 1);

    const limitNumber = Math.max(Number(limit) || 10, 1);

    return this.documentService.findAll(pageNumber, limitNumber, search);
  }

  @Get('document/:id')
  getDocument(
    @Param('id')
    id: string,
  ) {
    return this.documentService.findOne(id);
  }

  @Get('downloadDocument/:id')
  async downloadDocument(
    @Param('id')
    id: string,
    @Res()
    res: Response,
  ) {
    const document = await this.documentService.findDocumentById(id);

    if (!document.filePath || !fs.existsSync(document.filePath)) {
      throw new BadRequestException('File not found on server');
    }

    return res.download(document.filePath, document.fileName);
  }

  @Patch('updateDocument/:id')
  @UseInterceptors(FileInterceptor('file', multerOptions))
  updateDocument(
    @Param('id')
    id: string,
    @UploadedFile()
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('PDF file is required');
    }

    return this.documentService.update(id, file);
  }

  @Delete('deleteDocument/:id')
  deleteDocument(
    @Param('id')
    id: string,
  ) {
    return this.documentService.delete(id);
  }
}
