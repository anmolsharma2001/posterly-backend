import { Model } from 'mongoose';
import { AuthService } from './auth.service';
import { Employee, EmployeeDocument } from '../employees/employee.schema';
export declare class AuthController {
    private readonly authService;
    private employeeModel;
    constructor(authService: AuthService, employeeModel: Model<EmployeeDocument>);
    verify(token: string): Promise<{
        employee: import("mongoose").Document<unknown, {}, EmployeeDocument, {}, import("mongoose").DefaultSchemaOptions> & Employee & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
}
