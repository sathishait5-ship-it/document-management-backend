import {
  Injectable,
  NotFoundException,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as fs from 'fs';

import { Document, DocumentModel } from './schemas/document.schemas';
import {
  ApiResponse,
  apiResponse,
  Pagination,
} from '../common/helper/api-response.helper';

@Injectable()
export class DocumentService {
  constructor(
    @InjectModel(Document.name)
    private readonly documentModel: Model<DocumentModel>,
  ) {}

  private response<T, F = Record<string, unknown>>(
    message: string,
    data: T,
    statusCode: number = HttpStatus.OK,
    pagination: Pagination | null = null,
    filters: F | null = null,
    status = 'success',
  ): ApiResponse<T, F> {
    return apiResponse(message, data, statusCode, pagination, filters, status);
  }

  async upload(file: Express.Multer.File) {
    const existingDocument = await this.documentModel.findOne({
      fileName: file.originalname,
    });

    if (existingDocument) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      throw new BadRequestException('File name already exists');
    }

    const document = await this.documentModel.create({
      fileName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
    });

    return this.response(
      'Document uploaded successfully',
      document,
      HttpStatus.CREATED,
    );
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (search) {
      filter.fileName = {
        $regex: search,
        $options: 'i',
      };
    }

    const [documents, total] = await Promise.all([
      this.documentModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      this.documentModel.countDocuments(filter),
    ]);

    return this.response(
      'Documents fetched successfully',
      documents,
      HttpStatus.OK,
      {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      {
        search: search || '',
      },
    );
  }

  async findOne(id: string) {
    const document = await this.documentModel.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return this.response(
      'Document fetched successfully',
      document,
      HttpStatus.OK,
    );
  }

  async findDocumentById(id: string) {
    const document = await this.documentModel.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async update(id: string, file: Express.Multer.File) {
    const document = await this.documentModel.findById(id);

    if (!document) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      throw new NotFoundException('Document not found');
    }

    const existingDocument = await this.documentModel.findOne({
      fileName: file.originalname,
      _id: { $ne: id },
    });

    if (existingDocument) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      throw new BadRequestException('File name already exists');
    }

    const oldFilePath = document.filePath;

    document.fileName = file.originalname;
    document.filePath = file.path;
    document.fileSize = file.size;

    await document.save();

    if (oldFilePath && fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath);
    }

    return this.response(
      'Document updated successfully',
      document,
      HttpStatus.OK,
    );
  }

  async delete(id: string) {
    const document = await this.documentModel.findById(id);

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (document.filePath && fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    await this.documentModel.findByIdAndDelete(id);

    return this.response('Document deleted successfully', null, HttpStatus.OK);
  }
}
