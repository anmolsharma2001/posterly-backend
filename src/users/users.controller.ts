import { Controller, Post, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  register(@Body() dto: any) {
    return this.usersService.register(dto);
  }

  @Post('login')
  login(@Body() dto: any) {
    return this.usersService.login(dto.email, dto.password);
  }
}
