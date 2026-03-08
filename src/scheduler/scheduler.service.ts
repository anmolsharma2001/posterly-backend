import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from '../employees/employee.schema';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
    private readonly emailService: EmailService,
    private readonly authService: AuthService,
  ) {}

  // Runs every day at 8:00 AM
  @Cron('0 8 * * *')
  // @Cron('*/10 * * * * *')
  async handleDailyTasks() {
    this.logger.log(
      'Running daily scheduler tasks (Checking for reminders & carry-forward)...',
    );
    const employees = await this.employeeModel.find().exec();
    const today = new Date();
    const in7Days = new Date(today);
    in7Days.setDate(today.getDate() + 7);

    for (const emp of employees) {
      await this.checkAndSendReminder(
        emp,
        today,
        in7Days,
        'Birthday',
        emp.birthday,
      );
      await this.checkAndSendReminder(
        emp,
        today,
        in7Days,
        'Anniversary',
        emp.joiningDate,
      );
    }

    this.logger.log('Daily reminder check complete');
  }

  private async checkAndSendReminder(
    emp: EmployeeDocument,
    today: Date,
    in7Days: Date,
    occasion: string,
    date: Date,
  ) {
    if (!date) return;

    const next = this.getNextOccurrence(date, today);
    const daysLeft = this.daysDiff(today, next);

    if (daysLeft === 7) {
      try {
        const token = await this.authService.generateToken(
          emp['_id'].toString(),
          'reminder',
        );
        await this.emailService.sendReminderEmail(
          emp.email,
          emp.name,
          token,
          occasion,
          daysLeft,
        );
        this.logger.log(`Sent ${occasion} reminder to ${emp.email}`);
      } catch (e) {
        this.logger.error(
          `Failed to send reminder to ${emp.email}: ${e.message}`,
        );
      }
    }

    // Mark carried forward on occasion day if no image was uploaded
    if (
      daysLeft === 0 &&
      emp.imageStatus === 'notUploaded' &&
      emp.currentImage
    ) {
      await this.employeeModel.findByIdAndUpdate(emp['_id'], {
        imageStatus: 'carriedForward',
      });
      this.logger.log(`Marked ${emp.name} as carried forward for ${occasion}`);
    }
  }

  private getNextOccurrence(date: Date, from: Date): Date {
    const d = new Date(date);
    const next = new Date(from.getFullYear(), d.getMonth(), d.getDate());

    const todayStart = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate(),
    );
    if (next < todayStart) {
      next.setFullYear(next.getFullYear() + 1);
    }
    return next;
  }

  private daysDiff(a: Date, b: Date): number {
    const utc1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utc2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    const diffTime = utc2 - utc1;
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  }
}
