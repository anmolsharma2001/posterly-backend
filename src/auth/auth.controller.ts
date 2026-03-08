import { Controller, Get, Query, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthService } from './auth.service';
import { Employee, EmployeeDocument } from '../employees/employee.schema';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
  ) {}

  @Get('verify')
  async verify(@Query('token') token: string) {
    if (!token) throw new UnauthorizedException('No token provided');

    const { employeeId } = await this.authService.verifyToken(token);
    const employee = await this.employeeModel.findById(employeeId).exec();

    if (!employee) throw new UnauthorizedException('Employee not found');

    return { employee };
  }
}
