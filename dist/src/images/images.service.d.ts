import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from '../employees/employee.schema';
import { AuthService } from '../auth/auth.service';
export declare class ImagesService {
    private employeeModel;
    private readonly authService;
    constructor(employeeModel: Model<EmployeeDocument>, authService: AuthService);
    saveImage(file: Express.Multer.File, token: string): Promise<{
        employee: Employee;
    }>;
    getImagePath(employeeId: string): Promise<string>;
    savePoster(employeeId: string, occasion: string, file: Express.Multer.File): Promise<{
        success: boolean;
        url: string;
    }>;
}
