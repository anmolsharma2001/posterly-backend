import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SchedulerService } from './scheduler.service';
import { Employee, EmployeeSchema } from '../employees/employee.schema';
import { EmailModule } from '../email/email.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Employee.name, schema: EmployeeSchema }]),
    EmailModule,
    AuthModule,
  ],
  providers: [SchedulerService],
})
export class SchedulerModule {}
