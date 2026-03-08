import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmployeeDocument = Employee & Document;

export type ImageStatus = 'uploaded' | 'carriedForward' | 'notUploaded';

@Schema({ timestamps: true })
export class Employee {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  birthday: Date;

  @Prop()
  joiningDate: Date;

  @Prop()
  currentImage: string;

  @Prop()
  lastImageUpdateDate: Date;

  @Prop({ default: 'notUploaded', enum: ['uploaded', 'carriedForward', 'notUploaded'] })
  imageStatus: ImageStatus;

  @Prop({ type: Object, default: {} })
  finalPosters: Record<string, string>;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);
