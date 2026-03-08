import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    register(dto: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        role: string;
    }>;
    login(dto: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        name: string;
        email: string;
        role: string;
    }>;
}
