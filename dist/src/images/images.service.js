"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImagesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const employee_schema_1 = require("../employees/employee.schema");
const auth_service_1 = require("../auth/auth.service");
const path_1 = require("path");
const fs = require("fs");
let ImagesService = class ImagesService {
    employeeModel;
    authService;
    constructor(employeeModel, authService) {
        this.employeeModel = employeeModel;
        this.authService = authService;
    }
    async saveImage(file, token) {
        const { employeeId } = await this.authService.verifyToken(token);
        const employee = await this.employeeModel.findById(employeeId);
        if (!employee)
            throw new common_1.NotFoundException('Employee not found');
        if (employee.currentImage) {
            const oldPath = (0, path_1.join)(process.cwd(), 'uploads', employee.currentImage);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }
        const updated = await this.employeeModel.findByIdAndUpdate(employeeId, {
            currentImage: file.filename,
            lastImageUpdateDate: new Date(),
            imageStatus: 'uploaded',
        }, { new: true });
        if (!updated) {
            throw new common_1.NotFoundException('Employee not found during update');
        }
        return { employee: updated };
    }
    async getImagePath(employeeId) {
        const employee = await this.employeeModel.findById(employeeId);
        if (!employee || !employee.currentImage) {
            throw new common_1.NotFoundException('No image found for this employee');
        }
        const filepath = (0, path_1.join)(process.cwd(), 'uploads', employee.currentImage);
        if (!fs.existsSync(filepath)) {
            throw new common_1.NotFoundException('Image file not found');
        }
        return filepath;
    }
    async savePoster(employeeId, occasion, file) {
        const employee = await this.employeeModel.findById(employeeId);
        if (!employee) {
            if (fs.existsSync(file.path))
                fs.unlinkSync(file.path);
            throw new common_1.NotFoundException('Employee not found');
        }
        const currentPosters = employee.finalPosters || {};
        if (currentPosters[occasion]) {
            const oldPath = (0, path_1.join)(process.cwd(), 'uploads', currentPosters[occasion]);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }
        const updatedPosters = { ...currentPosters, [occasion]: file.filename };
        await this.employeeModel.findByIdAndUpdate(employeeId, { finalPosters: updatedPosters }, { new: true });
        return { success: true, url: `/api/images/${file.filename}` };
    }
};
exports.ImagesService = ImagesService;
exports.ImagesService = ImagesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        auth_service_1.AuthService])
], ImagesService);
//# sourceMappingURL=images.service.js.map