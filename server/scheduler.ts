import * as cron from 'node-cron';
import { log } from './vite';
import { ethers } from 'ethers';
import { storage } from './storage';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Configuration constants
const BATCH_SIZE = parseInt(process.env.AIRDROP_BATCH_SIZE || '50', 10);
const TX_TIMEOUT_MS = parseInt(process.env.TX_TIMEOUT_MS || '60000', 10); // 1 minute default
const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';

// --- ABI snippet ---
const ABI = [
  "function allowAirdrop(address[] users, address[] referrers) external"
];

// Function that will be executed every minute
const minutelyTask = async () => {
  try {
    const timestamp = new Date().toISOString();
    log(`[SCHEDULER] Minutely task executed at ${timestamp}`);
    
    // Execute allowAirdrop logic
    await executeAllowAirdrop();
    
  } catch (error) {
    console.error('Error in minutely task:', error);
  }
};

async function executeAllowAirdrop() {
  let entriesToProcess: any[] = [];
  
  try {
    // Check if required environment variables are set
    if (!process.env.RPC_URL || !process.env.PRIVATE_KEY || !process.env.CONTRACT_ADDRESS) {
      log('[SCHEDULER] Missing required environment variables (RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS)');
      return;
    }

    // --- Setup provider & wallet ---
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);

    // Fetch unexported entries from database (excludes exporting entries)
    const unexportedEntries = await storage.getUnexportedAirdropEntries(BATCH_SIZE);
    
    if (unexportedEntries.length === 0) {
      log('[SCHEDULER] No unexported airdrop entries found');
      return;
    }

    log(`[SCHEDULER] Loaded ${unexportedEntries.length} entries from DB`);

    // Validate and filter addresses
    const validEntries = [];
    const invalidEntries = [];

    for (const entry of unexportedEntries) {
      const userWallet = entry.userWallet.trim();
      const referrer = (entry.referrer || '').trim();

      // Validate user wallet address
      if (!ethers.isAddress(userWallet)) {
        invalidEntries.push({ wallet: userWallet, reason: 'Invalid user wallet address' });
        continue;
      }

      // Validate referrer address if provided
      if (referrer && !ethers.isAddress(referrer)) {
        invalidEntries.push({ wallet: userWallet, reason: 'Invalid referrer address' });
        continue;
      }

      validEntries.push({
        userWallet,
        referrer: referrer || ZERO_ADDRESS // Use zero address for empty referrers
      });
    }

    // Log invalid entries
    if (invalidEntries.length > 0) {
      log(`[SCHEDULER] ⚠️ Found ${invalidEntries.length} invalid entries:`);
      invalidEntries.forEach(({ wallet, reason }) => {
        log(`[SCHEDULER]   ${wallet}: ${reason}`);
      });
    }

    if (validEntries.length === 0) {
      log('[SCHEDULER] No valid entries to process');
      return;
    }

    entriesToProcess = validEntries;
    const users = validEntries.map(entry => entry.userWallet);
    const referrers = validEntries.map(entry => entry.referrer);

    log(`[SCHEDULER] Processing ${validEntries.length} valid entries`);

    // Mark entries as exporting to prevent concurrent processing
    await storage.markAirdropEntriesAsExporting(users);
    log(`[SCHEDULER] Marked ${users.length} entries as exporting`);

    // Call smart contract
    const tx = await contract.allowAirdrop(users, referrers);
    log(`[SCHEDULER] Transaction sent: ${tx.hash}`);

    // Wait for confirmation with timeout
    const receipt = await Promise.race([
      tx.wait(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Transaction timeout')), TX_TIMEOUT_MS)
      )
    ]);
    
    log(`[SCHEDULER] ✅ Confirmed in block: ${receipt.blockNumber}`);

    // Mark entries as exported in database
    await storage.markAirdropEntriesAsExported(users);
    log(`[SCHEDULER] ✅ Marked ${users.length} entries as exported`);

  } catch (error) {
    log(`[SCHEDULER] Error in executeAllowAirdrop: ${error}`);
    
    // Reset exporting status for failed entries
    if (entriesToProcess.length > 0) {
      const users = entriesToProcess.map(entry => entry.userWallet);
      try {
        await storage.resetExportingStatus(users);
        log(`[SCHEDULER] Reset exporting status for ${users.length} entries`);
      } catch (resetError) {
        log(`[SCHEDULER] Failed to reset exporting status: ${resetError}`);
      }
    }
    
    // Don't rethrow to prevent scheduler from stopping
  }
}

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