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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const employee_schema_1 = require("./employee.schema");
const email_service_1 = require("../email/email.service");
const auth_service_1 = require("../auth/auth.service");
const csvParser = require("csv-parser");
const stream_1 = require("stream");
let EmployeesService = class EmployeesService {
    employeeModel;
    emailService;
    authService;
    constructor(employeeModel, emailService, authService) {
        this.employeeModel = employeeModel;
        this.emailService = emailService;
        this.authService = authService;
    }
    async findAll() {
        return this.employeeModel.find().sort({ name: 1 }).exec();
    }
    async findById(id) {
        const emp = await this.employeeModel.findById(id).exec();
        if (!emp)
            throw new common_1.NotFoundException('Employee not found');
        return emp;
    }
    async create(dto) {
        const emp = new this.employeeModel(dto);
        return emp.save();
    }
    async update(id, dto) {
        const emp = await this.employeeModel.findByIdAndUpdate(id, dto, { new: true }).exec();
        if (!emp)
            throw new common_1.NotFoundException('Employee not found');
        return emp;
    }
    async remove(id) {
        await this.employeeModel.findByIdAndDelete(id).exec();
    }
    async getStats() {
        const [total, uploaded, carriedForward, notUploaded] = await Promise.all([
            this.employeeModel.countDocuments(),
            this.employeeModel.countDocuments({ imageStatus: 'uploaded' }),
            this.employeeModel.countDocuments({ imageStatus: 'carriedForward' }),
            this.employeeModel.countDocuments({ imageStatus: 'notUploaded' }),
        ]);
        return { total, uploaded, carriedForward, notUploaded };
    }
    async getUpcomingEvents(days = 30) {
        const employees = await this.employeeModel.find().exec();
        const today = new Date();
        const events = [];
        for (const emp of employees) {
            if (emp.birthday) {
                const nextBday = this.getNextOccurrence(emp.birthday, today);
                const diff = this.daysDiff(today, nextBday);
                if (diff >= 0 && diff <= days) {
                    events.push({
                        employee: emp,
                        occasion: 'Birthday',
                        occasionDate: nextBday,
                        yearsCount: null,
                    });
                }
            }
            if (emp.joiningDate) {
                const nextAnn = this.getNextOccurrence(emp.joiningDate, today);
                const diff = this.daysDiff(today, nextAnn);
                if (diff >= 0 && diff <= days) {
                    const yearsCount = today.getFullYear() - new Date(emp.joiningDate).getFullYear() + (diff === 0 ? 0 : (nextAnn.getFullYear() > today.getFullYear() ? 1 : 0));
                    events.push({
                        employee: emp,
                        occasion: 'Anniversary',
                        occasionDate: nextAnn,
                        yearsCount,
                    });
                }
            }
        }
        return events.sort((a, b) => new Date(a.occasionDate).getTime() - new Date(b.occasionDate).getTime());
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
    async importFromCsv(buffer) {
        const results = [];
        const errors = [];
        await new Promise((resolve, reject) => {
            const stream = stream_1.Readable.from(buffer);
            stream
                .pipe(csvParser({ mapHeaders: ({ header }) => header.replace(/^\uFEFF/, '').trim().toLowerCase().replace(/\s+/g, '') }))
                .on('data', (row) => results.push(row))
                .on('end', resolve)
                .on('error', reject);
        });
        let imported = 0;
        let skipped = 0;
        let alreadyAdded = 0;
        const parseDateHelper = (dateStr) => {
            if (!dateStr || typeof dateStr !== 'string' || !dateStr.trim())
                return undefined;
            const cleanStr = dateStr.trim();
            const parts = cleanStr.split(/[\/\-]/);
            let d;
            if (parts.length === 3) {
                if (parts[2].length === 4) {
                    d = new Date(Date.UTC(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10), 12, 0, 0));
                }
                else if (parts[0].length === 4) {
                    d = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 12, 0, 0));
                }
                else {
                    d = new Date(cleanStr);
                }
            }
            else {
                d = new Date(cleanStr);
            }
            return isNaN(d.getTime()) ? undefined : d;
        };
        for (const row of results) {
            const name = row['name'] || row['fullname'];
            const email = row['email']?.trim();
            const birthday = row['birthday'] || row['dob'];
            const joiningDate = row['joiningdate'] || row['joining_date'] || row['joiningDate'];
            if (!name || !email) {
                errors.push(`Skipped row: missing name or email`);
                skipped++;
                continue;
            }
            try {
                const parsedBirthday = parseDateHelper(birthday);
                const parsedJoiningDate = parseDateHelper(joiningDate);
                const existing = await this.employeeModel.findOne({ email }).exec();
                if (existing) {
                    errors.push(`Employee with email ${email} is already added.`);
                    alreadyAdded++;
                }
                else {
                    await this.employeeModel.create({
                        name,
                        email,
                        ...(parsedBirthday ? { birthday: parsedBirthday } : {}),
                        ...(parsedJoiningDate ? { joiningDate: parsedJoiningDate } : {}),
                        imageStatus: 'notUploaded',
                    });
                    imported++;
                }
            }
            catch (e) {
                errors.push(`Error for ${email}: ${e.message}`);
                skipped++;
            }
        }
        return { imported, skipped, errors, alreadyAdded };
    }
    async sendBulkUploadEmails() {
        const employees = await this.employeeModel.find({ imageStatus: 'notUploaded' }).exec();
        let sent = 0;
        let failed = 0;
        for (const emp of employees) {
            try {
                const token = await this.authService.generateToken(emp['_id'].toString(), 'upload');
                await this.emailService.sendUploadEmail(emp.email, emp.name, token);
                sent++;
            }
            catch (e) {
                console.error(`Failed to send bulk email to ${emp.email}:`, e);
                failed++;
            }
        }
        return { sent, failed };
    }
    async sendManualReminders() {
        const employees = await this.employeeModel.find().exec();
        const today = new Date();
        const in7Days = new Date(today);
        in7Days.setDate(today.getDate() + 7);
        let sent = 0;
        let failed = 0;
        for (const emp of employees) {
            const dates = [
                { d: emp.birthday, occ: 'Birthday' },
                { d: emp.joiningDate, occ: 'Anniversary' }
            ];
            for (const { d, occ } of dates) {
                if (!d)
                    continue;
                const next = this.getNextOccurrence(d, today);
                const daysLeft = this.daysDiff(today, next);
                if (daysLeft >= 0 && daysLeft <= 7) {
                    try {
                        const token = await this.authService.generateToken(emp['_id'].toString(), 'reminder');
                        await this.emailService.sendReminderEmail(emp.email, emp.name, token, occ, daysLeft);
                        sent++;
                    }
                    catch (e) {
                        console.error(`Failed to send reminder email to ${emp.email}:`, e);
                        failed++;
                    }
                }
            }
        }
        return { sent, failed };
    }
    async markCarriedForwardIfNeeded() {
        const today = new Date();
        const employees = await this.employeeModel.find().exec();
        for (const emp of employees) {
            let isOccasionDay = false;
            if (emp.birthday) {
                const d = new Date(emp.birthday);
                if (d.getMonth() === today.getMonth() && d.getDate() === today.getDate()) {
                    isOccasionDay = true;
                }
            }
            if (!isOccasionDay && emp.joiningDate) {
                const d = new Date(emp.joiningDate);
                if (d.getMonth() === today.getMonth() && d.getDate() === today.getDate()) {
                    isOccasionDay = true;
                }
            }
            if (isOccasionDay && emp.imageStatus === 'notUploaded' && emp.currentImage) {
                await this.employeeModel.findByIdAndUpdate(emp['_id'], { imageStatus: 'carriedForward' });
            }
        }
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        email_service_1.EmailService,
        auth_service_1.AuthService])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map