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
    
    // Verify contract exists at address
    const contractCode = await provider.getCode(process.env.CONTRACT_ADDRESS!);
    if (contractCode === '0x') {
      log(`[SCHEDULER] ❌ No contract code found at address: ${process.env.CONTRACT_ADDRESS}`);
      return;
    }
    
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);

    // Fetch unexported users from database
    const unexportedUsers = await storage.getUnexportedUsers(BATCH_SIZE);
    
    if (unexportedUsers.length === 0) {
      log('[SCHEDULER] No unexported users found');
      return;
    }

    log(`[SCHEDULER] Loaded ${unexportedUsers.length} users from DB`);

    // Validate and filter addresses
    const validEntries = [];
    const invalidEntries = [];

    for (const user of unexportedUsers) {
      const userWallet = (user.walletAddress || '').trim();
      const referrer = (user.referredBy || '').trim();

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
        userId: user.id,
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
    const walletAddresses = validEntries.map(entry => entry.userWallet);
    const referrers = validEntries.map(entry => entry.referrer);
    const userIds = validEntries.map(entry => entry.userId);

    log(`[SCHEDULER] Processing ${validEntries.length} valid entries`);

    // Call smart contract
    const tx = await contract.allowAirdrop(walletAddresses, referrers);
    log(`[SCHEDULER] Transaction sent: ${tx.hash}`);

    // Wait for confirmation with timeout
    const receipt = await Promise.race([
      tx.wait(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Transaction timeout')), TX_TIMEOUT_MS)
      )
    ]);
    
    log(`[SCHEDULER] ✅ Confirmed in block: ${receipt.blockNumber}`);
    
    // Verify transaction success before marking as exported
    if (receipt.status !== 1) {
      log(`[SCHEDULER] ❌ Transaction failed with status: ${receipt.status}`);
      return;
    }

    // Mark users as exported in database only after successful transaction
    await storage.markUsersAsExported(userIds);
    log(`[SCHEDULER] ✅ Marked ${userIds.length} users as exported`);

  } catch (error) {
    log(`[SCHEDULER] Error in executeAllowAirdrop: ${error}`);
    
    // No need to reset exporting status since we don't use it for users table
    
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