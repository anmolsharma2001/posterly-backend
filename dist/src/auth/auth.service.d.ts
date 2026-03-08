import { Model } from 'mongoose';
import { AuthTokenDocument } from './auth-token.schema';
export declare class AuthService {
    private authTokenModel;
    constructor(authTokenModel: Model<AuthTokenDocument>);
    generateToken(employeeId: string, type?: 'upload' | 'reminder'): Promise<string>;
    verifyToken(token: string): Promise<{
        employeeId: string;
    }>;
    revokeToken(token: string): Promise<void>;
}
