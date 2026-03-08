import { EmployeesService } from './employees.service';
export declare class EmployeesController {
    private readonly employeesService;
    constructor(employeesService: EmployeesService);
    findAll(): Promise<import("./employee.schema").Employee[]>;
    getStats(): Promise<{
        total: number;
        uploaded: number;
        carriedForward: number;
        notUploaded: number;
    }>;
    getUpcomingEvents(days: string): Promise<any[]>;
    findOne(id: string): Promise<import("./employee.schema").Employee>;
    create(dto: any): Promise<import("./employee.schema").Employee>;
    update(id: string, dto: any): Promise<import("./employee.schema").Employee>;
    remove(id: string): Promise<void>;
    importCsv(file: Express.Multer.File): Promise<{
        imported: number;
        skipped: number;
        errors: string[];
        alreadyAdded: number;
    }>;
    sendBulkEmail(): Promise<{
        sent: number;
        failed: number;
    }>;
    sendReminders(): Promise<{
        sent: number;
        failed: number;
    }>;
}
