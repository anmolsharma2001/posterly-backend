import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from '../employees/employee.schema';
import { AuthService } from '../auth/auth.service';
import { join } from 'path';
import * as fs from 'fs';

@Injectable()
export class ImagesService {
  constructor(
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
    private readonly authService: AuthService,
  ) {}

  async saveImage(file: Express.Multer.File, token: string): Promise<{ employee: Employee }> {
    const { employeeId } = await this.authService.verifyToken(token);
    const employee = await this.employeeModel.findById(employeeId);

    if (!employee) throw new NotFoundException('Employee not found');

    // Delete old image if exists
    if (employee.currentImage) {
      const oldPath = join(process.cwd(), 'uploads', employee.currentImage);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const updated = await this.employeeModel.findByIdAndUpdate(
      employeeId,
      {
        currentImage: file.filename,
        lastImageUpdateDate: new Date(),
        imageStatus: 'uploaded',
      },
      { new: true },
    );

    if (!updated) {
      throw new NotFoundException('Employee not found during update');
    }

    return { employee: updated };
  }

  async getImagePath(employeeId: string): Promise<string> {
    const employee = await this.employeeModel.findById(employeeId);
    if (!employee || !employee.currentImage) {
      throw new NotFoundException('No image found for this employee');
    }
    const filepath = join(process.cwd(), 'uploads', employee.currentImage);
    if (!fs.existsSync(filepath)) {
      throw new NotFoundException('Image file not found');
    }
    return filepath;
  }

  async savePoster(employeeId: string, occasion: string, file: Express.Multer.File): Promise<{ success: boolean; url: string }> {
    const employee = await this.employeeModel.findById(employeeId);
    if (!employee) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      throw new NotFoundException('Employee not found');
    }

    const currentPosters = employee.finalPosters || {};

    if (currentPosters[occasion]) {
      const oldPath = join(process.cwd(), 'uploads', currentPosters[occasion]);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const updatedPosters = { ...currentPosters, [occasion]: file.filename };

    await this.employeeModel.findByIdAndUpdate(
      employeeId,
      { finalPosters: updatedPosters },
      { new: true }
    );

    return { success: true, url: `/api/images/${file.filename}` };
  }
}
