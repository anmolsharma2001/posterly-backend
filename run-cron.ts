import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { SchedulerService } from './src/scheduler/scheduler.service';

async function runTest() {
  console.log('Starting NestJS application context...');
  const app = await NestFactory.createApplicationContext(AppModule);
  
  console.log('Fetching SchedulerService...');
  const scheduler = app.get(SchedulerService);
  
  console.log('Triggering daily tasks manually...');
  try {
    await scheduler.handleDailyTasks();
    console.log('Finished triggering daily tasks.');
  } catch (error) {
    console.error('Error running daily tasks:', error);
  }

  await app.close();
  console.log('Closed application context.');
}

runTest();
