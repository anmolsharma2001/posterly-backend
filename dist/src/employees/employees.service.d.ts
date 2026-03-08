import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './employee.schema';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';
export declare class EmployeesService {
    private employeeModel;
    private readonly emailService;
    private readonly authService;
    constructor(employeeModel: Model<EmployeeDocument>, emailService: EmailService, authService: AuthService);
    findAll(): Promise<Employee[]>;
    findById(id: string): Promise<Employee>;
    create(dto: Partial<Employee>): Promise<Employee>;
    update(id: string, dto: Partial<Employee>): Promise<Employee>;
    remove(id: string): Promise<void>;
    getStats(): Promise<{
        total: number;
        uploaded: number;
        carriedForward: number;
        notUploaded: number;
    }>;
    getUpcomingEvents(days?: number): Promise<any[]>;
    private getNextOccurrence;
    private daysDiff;
    importFromCsv(buffer: Buffer): Promise<{
        imported: number;
        skipped: number;
        errors: string[];
        alreadyAdded: number;
    }>;
    sendBulkUploadEmails(): Promise<{
        sent: number;
        failed: number;
    }>;
    sendManualReminders(): Promise<{
        sent: number;
        failed: number;
    }>;
    markCarriedForwardIfNeeded(): Promise<void>;
}
