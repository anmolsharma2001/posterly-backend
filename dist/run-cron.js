"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./src/app.module");
const scheduler_service_1 = require("./src/scheduler/scheduler.service");
async function runTest() {
    console.log('Starting NestJS application context...');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    console.log('Fetching SchedulerService...');
    const scheduler = app.get(scheduler_service_1.SchedulerService);
    console.log('Triggering daily tasks manually...');
    try {
        await scheduler.handleDailyTasks();
        console.log('Finished triggering daily tasks.');
    }
    catch (error) {
        console.error('Error running daily tasks:', error);
    }
    await app.close();
    console.log('Closed application context.');
}
runTest();
//# sourceMappingURL=run-cron.js.map