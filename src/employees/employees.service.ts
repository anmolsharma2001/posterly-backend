import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './employee.schema';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';
import * as csvParser from 'csv-parser';
import { Readable } from 'stream';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
    private readonly emailService: EmailService,
    private readonly authService: AuthService,
  ) {}

  async findAll(): Promise<Employee[]> {
    return this.employeeModel.find().sort({ name: 1 }).exec();
  }

  async findById(id: string): Promise<Employee> {
    const emp = await this.employeeModel.findById(id).exec();
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async create(dto: Partial<Employee>): Promise<Employee> {
    const emp = new this.employeeModel(dto);
    return emp.save();
  }

  async update(id: string, dto: Partial<Employee>): Promise<Employee> {
    const emp = await this.employeeModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async remove(id: string): Promise<void> {
    await this.employeeModel.findByIdAndDelete(id).exec();
  }

  async getStats() {
    const [total, uploaded, carriedForward, notUploaded] = await Promise.all([
      this.employeeModel.countDocuments(),
      this.employeeModel.countDocuments({ imageStatus: 'uploaded' }),
      this.employeeModel.countDocuments({ imageStatus: 'carriedForward' }),
      this.employeeModel.countDocuments({ imageStatus: 'notUploaded' }),
    ]);
    return { total, uploaded, carriedForward, notUploaded };
  }

  async getUpcomingEvents(days = 30): Promise<any[]> {
    const employees = await this.employeeModel.find().exec();
    const today = new Date();
    const events: any[] = [];

    for (const emp of employees) {
      // Birthday
      if (emp.birthday) {
        const nextBday = this.getNextOccurrence(emp.birthday, today);
        const diff = this.daysDiff(today, nextBday);
        if (diff >= 0 && diff <= days) {
          events.push({
            employee: emp,
            occasion: 'Birthday',
            occasionDate: nextBday,
            yearsCount: null,
          });
        }
      }

      // Anniversary
      if (emp.joiningDate) {
        const nextAnn = this.getNextOccurrence(emp.joiningDate, today);
        const diff = this.daysDiff(today, nextAnn);
        if (diff >= 0 && diff <= days) {
          const yearsCount = today.getFullYear() - new Date(emp.joiningDate).getFullYear() + (diff === 0 ? 0 : (nextAnn.getFullYear() > today.getFullYear() ? 1 : 0));
          events.push({
            employee: emp,
            occasion: 'Anniversary',
            occasionDate: nextAnn,
            yearsCount,
          });
        }
      }
    }

    return events.sort((a, b) => new Date(a.occasionDate).getTime() - new Date(b.occasionDate).getTime());
  }

  private getNextOccurrence(date: Date, from: Date): Date {
    const d = new Date(date);
    const next = new Date(from.getFullYear(), d.getMonth(), d.getDate());
    
    // If the next occurrence is strictly before today (ignoring time), push to next year.
    const todayStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    if (next < todayStart) {
      next.setFullYear(next.getFullYear() + 1);
    }
    return next;
  }

  private daysDiff(a: Date, b: Date): number {
    // Strip time components out for absolute day differences
    const utc1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utc2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    const diffTime = utc2 - utc1;
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  }

  async importFromCsv(buffer: Buffer): Promise<{ imported: number; skipped: number; errors: string[]; alreadyAdded: number }> {
    const results: any[] = [];
    const errors: string[] = [];

    await new Promise<void>((resolve, reject) => {
      const stream = Readable.from(buffer);
      stream
        .pipe(csvParser({ mapHeaders: ({ header }) => header.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/\s+/g, '') }))
        .on('data', (row) => results.push(row))
        .on('end', resolve)
        .on('error', reject);
    });

    let imported = 0;
    let skipped = 0;
    let alreadyAdded = 0;

    const parseDateHelper = (dateStr: string): Date | undefined => {
      if (!dateStr || typeof dateStr !== 'string' || !dateStr.trim()) return undefined;
      const cleanStr = dateStr.trim();
      const parts = cleanStr.split(/[\/\-]/);
      let d: Date;
      if (parts.length === 3) {
        if (parts[2].length === 4) {
          // DD/MM/YYYY or DD-MM-YYYY
          d = new Date(Date.UTC(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10), 12, 0, 0));
        } else if (parts[0].length === 4) {
          // YYYY-MM-DD or YYYY/MM/DD
          d = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 12, 0, 0));
        } else {
          d = new Date(cleanStr);
        }
      } else {
        d = new Date(cleanStr);
      }
      return isNaN(d.getTime()) ? undefined : d;
    };

    for (const row of results) {
      const name = row['name'] || row['fullname'];
      const email = row['email']?.trim();
      const birthday = row['birthday'] || row['dob'];
      const joiningDate = row['joiningdate'] || row['joining_date'] || row['joiningDate'];

      if (!name || !email) {
        errors.push(`Skipped row: missing name or email`);
        skipped++;
        continue;
      }

      try {
        const parsedBirthday = parseDateHelper(birthday);
        const parsedJoiningDate = parseDateHelper(joiningDate);

        const existing = await this.employeeModel.findOne({ email }).exec();
        if (existing) {
          errors.push(`Employee with email ${email} is already added.`);
          alreadyAdded++;
        } else {
          await this.employeeModel.create({
            name,
            email,
            ...(parsedBirthday ? { birthday: parsedBirthday } : {}),
            ...(parsedJoiningDate ? { joiningDate: parsedJoiningDate } : {}),
            imageStatus: 'notUploaded',
          });
          imported++;
        }
      } catch (e) {
        errors.push(`Error for ${email}: ${e.message}`);
        skipped++;
      }
    }

    return { imported, skipped, errors, alreadyAdded };
  }

  async sendBulkUploadEmails(): Promise<{ sent: number; failed: number }> {
    const employees = await this.employeeModel.find({ imageStatus: 'notUploaded' }).exec();
    let sent = 0;
    let failed = 0;

    for (const emp of employees) {
      try {
        const token = await this.authService.generateToken(emp['_id'].toString(), 'upload');
        await this.emailService.sendUploadEmail(emp.email, emp.name, token);
        sent++;
      } catch (e) {
        console.error(`Failed to send bulk email to ${emp.email}:`, e);
        failed++;
      }
    }

    return { sent, failed };
  }

  async sendManualReminders(): Promise<{ sent: number; failed: number }> {
    // Manually trigger the 7-day reminder logic for testing or manual execution
    const employees = await this.employeeModel.find().exec();
    const today = new Date();
    const in7Days = new Date(today);
    in7Days.setDate(today.getDate() + 7);

    let sent = 0;
    let failed = 0;

    for (const emp of employees) {
      const dates = [
        { d: emp.birthday, occ: 'Birthday' },
        { d: emp.joiningDate, occ: 'Anniversary' }
      ];

      for (const { d, occ } of dates) {
        if (!d) continue;
        const next = this.getNextOccurrence(d, today);
        const daysLeft = this.daysDiff(today, next);

        if (daysLeft >= 0 && daysLeft <= 7) {
          try {
            const token = await this.authService.generateToken(emp['_id'].toString(), 'reminder');
            await this.emailService.sendReminderEmail(emp.email, emp.name, token, occ, daysLeft);
            sent++;
          } catch (e) {
            console.error(`Failed to send reminder email to ${emp.email}:`, e);
            failed++;
          }
        }
      }
    }

    return { sent, failed };
  }

  async markCarriedForwardIfNeeded(): Promise<void> {
    const today = new Date();
    const employees = await this.employeeModel.find().exec();

    for (const emp of employees) {
      let isOccasionDay = false;

      if (emp.birthday) {
        const d = new Date(emp.birthday);
        if (d.getMonth() === today.getMonth() && d.getDate() === today.getDate()) {
          isOccasionDay = true;
        }
      }

      if (!isOccasionDay && emp.joiningDate) {
        const d = new Date(emp.joiningDate);
        if (d.getMonth() === today.getMonth() && d.getDate() === today.getDate()) {
          isOccasionDay = true;
        }
      }

      if (isOccasionDay && emp.imageStatus === 'notUploaded' && emp.currentImage) {
        await this.employeeModel.findByIdAndUpdate(emp['_id'], { imageStatus: 'carriedForward' });
      }
    }
  }
}
