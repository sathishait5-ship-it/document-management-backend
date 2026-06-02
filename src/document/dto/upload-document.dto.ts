import { IsNotEmpty, IsString, IsNumber } from 'class-validator';

export class UploadDocumentDto {
  @IsString()
  @IsNotEmpty()
  fileName!: string;

  @IsString()
  @IsNotEmpty()
  filePath!: string;

  @IsNumber()
  fileSize!: number;
}
