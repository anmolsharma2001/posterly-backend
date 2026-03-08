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
var SchedulerService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const employee_schema_1 = require("../employees/employee.schema");
const email_service_1 = require("../email/email.service");
const auth_service_1 = require("../auth/auth.service");
let SchedulerService = SchedulerService_1 = class SchedulerService {
    employeeModel;
    emailService;
    authService;
    logger = new common_1.Logger(SchedulerService_1.name);
    constructor(employeeModel, emailService, authService) {
        this.employeeModel = employeeModel;
        this.emailService = emailService;
        this.authService = authService;
    }
    async handleDailyTasks() {
        this.logger.log('Running daily scheduler tasks (Checking for reminders & carry-forward)...');
        const employees = await this.employeeModel.find().exec();
        const today = new Date();
        const in7Days = new Date(today);
        in7Days.setDate(today.getDate() + 7);
        for (const emp of employees) {
            await this.checkAndSendReminder(emp, today, in7Days, 'Birthday', emp.birthday);
            await this.checkAndSendReminder(emp, today, in7Days, 'Anniversary', emp.joiningDate);
        }
        this.logger.log('Daily reminder check complete');
    }
    async checkAndSendReminder(emp, today, in7Days, occasion, date) {
        if (!date)
            return;
        const next = this.getNextOccurrence(date, today);
        const daysLeft = this.daysDiff(today, next);
        if (daysLeft === 7) {
            try {
                const token = await this.authService.generateToken(emp['_id'].toString(), 'reminder');
                await this.emailService.sendReminderEmail(emp.email, emp.name, token, occasion, daysLeft);
                this.logger.log(`Sent ${occasion} reminder to ${emp.email}`);
            }
            catch (e) {
                this.logger.error(`Failed to send reminder to ${emp.email}: ${e.message}`);
            }
        }
        if (daysLeft === 0 &&
            emp.imageStatus === 'notUploaded' &&
            emp.currentImage) {
            await this.employeeModel.findByIdAndUpdate(emp['_id'], {
                imageStatus: 'carriedForward',
            });
            this.logger.log(`Marked ${emp.name} as carried forward for ${occasion}`);
        }
    }
    getNextOccurrence(date, from) {
        const d = new Date(date);
        const next = new Date(from.getFullYear(), d.getMonth(), d.getDate());
        const todayStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
        if (next < todayStart) {
            next.setFullYear(next.getFullYear() + 1);
        }
        return next;
    }
    daysDiff(a, b) {
        const utc1 = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
        const utc2 = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
        const diffTime = utc2 - utc1;
        return Math.round(diffTime / (1000 * 60 * 60 * 24));
    }
};
exports.SchedulerService = SchedulerService;
__decorate([
    (0, schedule_1.Cron)('0 8 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SchedulerService.prototype, "handleDailyTasks", null);
exports.SchedulerService = SchedulerService = SchedulerService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        email_service_1.EmailService,
        auth_service_1.AuthService])
], SchedulerService);
//# sourceMappingURL=scheduler.service.js.map