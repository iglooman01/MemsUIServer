import * as cron from 'node-cron';
import { log } from './vite';

// Function that will be executed every minute
const minutelyTask = async () => {
  try {
    const timestamp = new Date().toISOString();
    log(`[SCHEDULER] Minutely task executed at ${timestamp}`);
    
    // Add your custom logic here
    // Examples:
    // - Update database records
    // - Check smart contract events
    // - Send notifications
    // - Clean up expired data
    // - Sync external data
    
    console.log('Minutely task completed successfully');
  } catch (error) {
    console.error('Error in minutely task:', error);
  }
};

// Initialize the scheduler
export const initializeScheduler = () => {
  // Schedule task to run every minute
  // Cron pattern: '* * * * *' means every minute
  // Breakdown: minute hour day month dayOfWeek
  cron.schedule('* * * * *', minutelyTask, {
    timezone: 'UTC'
  });
  
  log('[SCHEDULER] Initialized - task will run every minute');
  
  // Optional: You can add more scheduled tasks here
  // Example: Daily task at midnight
  // cron.schedule('0 0 * * *', dailyTask, {
  //   scheduled: true,
  //   timezone: 'UTC'
  // });
  
  // Example: Hourly task
  // cron.schedule('0 * * * *', hourlyTask, {
  //   scheduled: true,
  //   timezone: 'UTC'
  // });
};

// Export the task function for testing purposes
export { minutelyTask };