import { ImagesService } from './images.service';
import { Response } from 'express';
export declare class ImagesController {
    private readonly imagesService;
    constructor(imagesService: ImagesService);
    uploadImage(file: Express.Multer.File, token: string): Promise<{
        employee: import("../employees/employee.schema").Employee;
    }>;
    downloadImage(employeeId: string, res: Response): Promise<void>;
    uploadFinalPoster(employeeId: string, occasion: string, file: Express.Multer.File): Promise<{
        success: boolean;
        url: string;
    }>;
}
