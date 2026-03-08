import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
export declare class UsersService {
    private userModel;
    constructor(userModel: Model<UserDocument>);
    register(dto: Partial<User>): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        role: string;
    }>;
    login(email: string, pass: string): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        role: string;
    }>;
}
