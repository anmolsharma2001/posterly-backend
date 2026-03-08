import { Model } from 'mongoose';
import { EmployeeDocument } from '../employees/employee.schema';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';
export declare class SchedulerService {
    private employeeModel;
    private readonly emailService;
    private readonly authService;
    private readonly logger;
    constructor(employeeModel: Model<EmployeeDocument>, emailService: EmailService, authService: AuthService);
    handleDailyTasks(): Promise<void>;
    private checkAndSendReminder;
    private getNextOccurrence;
    private daysDiff;
}
