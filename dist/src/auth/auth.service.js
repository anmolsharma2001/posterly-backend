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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const auth_token_schema_1 = require("./auth-token.schema");
const uuid_1 = require("uuid");
let AuthService = class AuthService {
    authTokenModel;
    constructor(authTokenModel) {
        this.authTokenModel = authTokenModel;
    }
    async generateToken(employeeId, type = 'upload') {
        const token = (0, uuid_1.v4)();
        const expiryHours = Number(process.env.TOKEN_EXPIRY_HOURS) || 72;
        const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);
        await this.authTokenModel.create({ employeeId, token, expiresAt, type });
        return token;
    }
    async verifyToken(token) {
        const authToken = await this.authTokenModel.findOne({ token }).exec();
        if (!authToken) {
            throw new common_1.UnauthorizedException('Invalid token');
        }
        if (authToken.expiresAt < new Date()) {
            await this.authTokenModel.findByIdAndDelete(authToken._id);
            throw new common_1.UnauthorizedException('Token expired');
        }
        return { employeeId: authToken.employeeId.toString() };
    }
    async revokeToken(token) {
        await this.authTokenModel.deleteOne({ token });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(auth_token_schema_1.AuthToken.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], AuthService);
//# sourceMappingURL=auth.service.js.map