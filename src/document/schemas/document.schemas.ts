import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DocumentModel = HydratedDocument<Document>;

@Schema({
  timestamps: true,
})
export class Document {
  @Prop({ required: true })
  fileName!: string;

  @Prop({ required: true })
  filePath!: string;

  @Prop({ required: true })
  fileSize!: number;
}

export const DocumentSchema = SchemaFactory.createForClass(Document);
