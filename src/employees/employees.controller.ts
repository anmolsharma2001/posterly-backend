import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  UploadedFile, UseInterceptors, HttpCode, HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  findAll() {
    return this.employeesService.findAll();
  }

  @Get('stats')
  getStats() {
    return this.employeesService.getStats();
  }

  @Get('upcoming-events')
  getUpcomingEvents(@Query('days') days: string) {
    return this.employeesService.getUpcomingEvents(Number(days) || 30);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeesService.findById(id);
  }

  @Post()
  create(@Body() dto: any) {
    return this.employeesService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: any) {
    return this.employeesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.employeesService.remove(id);
  }

  @Post('import-csv')
  @UseInterceptors(FileInterceptor('file'))
  importCsv(@UploadedFile() file: Express.Multer.File) {
    return this.employeesService.importFromCsv(file.buffer);
  }

  @Post('send-bulk-email')
  sendBulkEmail() {
    return this.employeesService.sendBulkUploadEmails();
  }

  @Post('send-reminders')
  sendReminders() {
    return this.employeesService.sendManualReminders();
  }
}
