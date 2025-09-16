import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { insertUserSchema, insertUserTaskSchema, insertAirdropSchema, users, airdrops } from "@shared/schema";
import { sendOtpEmail } from "./services/emailService";
import { z } from "zod";
import { count } from "drizzle-orm";

// Initialize database connection
const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get contract configuration endpoint
  app.get("/api/config/contract", async (req, res) => {
    try {
      const contractConfig = {
        address: process.env.CONTRACT_ADDRESS,
        rpcUrl: process.env.RPC_URL,
        network: process.env.NETWORK || 'testnet'
      };
      
      // Validate contract address exists
      if (!contractConfig.address) {
        return res.status(500).json({ 
          error: "Contract address not configured" 
        });
      }
      
      res.json(contractConfig);
    } catch (error) {
      console.error("Error getting contract config:", error);
      res.status(500).json({ error: "Failed to get contract configuration" });
    }
  });
  
  // Send OTP endpoint
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user if doesn't exist
        const referralCode = generateReferralCode();
        user = await storage.createUser({
          email,
          referralCode,
          isEmailVerified: false,
        });
        
        // Also persist to database for testing/debugging
        try {
          await db.insert(users).values({
            id: user.id,
            email: user.email,
            referralCode: user.referralCode,
            isEmailVerified: false,
            createdAt: user.createdAt,
          });
          console.log(`User ${email} persisted to database`);
        } catch (error) {
          console.error("Error persisting user to database:", error);
        }
      }

      const otpCode = generateOTP();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await storage.updateUser(user.id, {
        otpCode,
        otpExpiresAt,
      });

      // Send OTP email using Sendgrid
      const emailSent = await sendOtpEmail(email, otpCode);
      
      if (!emailSent) {
        console.log(`Fallback: OTP for ${email}: ${otpCode}`);
      }
      
      res.json({ message: "OTP sent successfully", userId: user.id });
    } catch (error) {
      res.status(500).json({ error: "Failed to send OTP" });
    }
  });

  // Verify OTP endpoint
  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { email, otp, walletAddress, referrer } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ error: "Email and OTP are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Allow universal test OTP "123456" for development/testing
      const isValidOtp = user.otpCode === otp || (process.env.NODE_ENV === 'development' && otp === '123456');
      
      if (!user.otpCode || !isValidOtp) {
        return res.status(400).json({ error: "Invalid OTP" });
      }

      // Skip expiry check for test OTP
      if (otp !== '123456' && (!user.otpExpiresAt || new Date() > user.otpExpiresAt)) {
        return res.status(400).json({ error: "OTP expired" });
      }

      const updatedUser = await storage.updateUser(user.id, {
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        otpCode: null,
        otpExpiresAt: null,
      });

      // Initialize user tasks
      const tasks = await storage.getAllTasks();
      for (const task of tasks) {
        const existingUserTask = await storage.getUserTask(user.id, task.id);
        if (!existingUserTask) {
          await storage.createUserTask({
            userId: user.id,
            taskId: task.id,
            isCompleted: false,
          });
        }
      }

      // Create airdrop entry - check database directly to ensure consistency
      const existingAirdropResult = await db
        .select()
        .from(airdrops)
        .where(eq(airdrops.userId, user.id))
        .limit(1);
      
      if (existingAirdropResult.length === 0) {
        // Create airdrop directly in database
        await db.insert(airdrops).values({
          userId: user.id,
          amount: "1000", // 1000 MEMES tokens
          tokenSymbol: "MEMES",
          isClaimed: false,
        });
        
        // Also create in storage for consistency
        await storage.createAirdrop({
          userId: user.id,
          amount: "1000", // 1000 MEMES tokens
          tokenSymbol: "MEMES",
          isClaimed: false,
        });
      }

      // Update user with wallet address and referrer if provided
      const updates: any = {};
      if (walletAddress) {
        updates.walletAddress = walletAddress;
      }
      if (referrer && updatedUser && !updatedUser.referredBy) {
        updates.referredBy = referrer;
      }
      
      if (Object.keys(updates).length > 0) {
        await storage.updateUser(user.id, updates);
      }
      
      // Update in database
      if (updatedUser) {
        try {
          const dbUpdates: any = { 
            isEmailVerified: true,
            emailVerifiedAt: updatedUser.emailVerifiedAt
          };
          if (walletAddress) {
            dbUpdates.walletAddress = walletAddress;
          }
          if (referrer && !updatedUser.referredBy) {
            dbUpdates.referredBy = referrer;
          }
          
          await db.update(users)
            .set(dbUpdates)
            .where(eq(users.id, user.id));
          console.log(`Email verification updated in database for ${user.email}`);
          
          if (referrer) {
            console.log(`Referrer ${referrer} updated for user ${user.email}`);
          }
        } catch (error) {
          console.error("Error updating user data in database:", error);
        }
      }

      // No need for separate airdrop_list entries - users table now contains all needed info

      res.json({ message: "Email verified successfully", user: updatedUser });
    } catch (error) {
      res.status(500).json({ error: "Failed to verify OTP" });
    }
  });

  // Get user profile
  app.get("/api/users/:email", async (req, res) => {
    try {
      const user = await storage.getUserByEmail(req.params.email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });


  // Get user tasks
  app.get("/api/users/:userId/tasks", async (req, res) => {
    try {
      const tasks = await storage.getUserTasks(req.params.userId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user tasks" });
    }
  });

  // Complete task
  app.post("/api/users/:userId/tasks/:taskId/complete", async (req, res) => {
    try {
      const { userId, taskId } = req.params;
      
      const userTask = await storage.getUserTask(userId, taskId);
      if (!userTask) {
        return res.status(404).json({ error: "Task not found" });
      }

      if (userTask.isCompleted) {
        return res.status(400).json({ error: "Task already completed" });
      }

      const updatedTask = await storage.updateUserTask(userTask.id, {
        isCompleted: true,
        completedAt: new Date(),
      });

      res.json({ message: "Task completed successfully", task: updatedTask });
    } catch (error) {
      res.status(500).json({ error: "Failed to complete task" });
    }
  });

  // Get user airdrop status
  app.get("/api/users/:userId/airdrop", async (req, res) => {
    try {
      const airdrop = await storage.getUserAirdrop(req.params.userId);
      if (!airdrop) {
        return res.status(404).json({ error: "Airdrop not found" });
      }
      res.json(airdrop);
    } catch (error) {
      res.status(500).json({ error: "Failed to get airdrop" });
    }
  });

  // Claim airdrop
  app.post("/api/users/:userId/airdrop/claim", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Check user exists and is verified in database
      const userResult = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (userResult.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      const user = userResult[0];
      if (!user.isEmailVerified) {
        return res.status(400).json({ error: "Email not verified" });
      }

      // Check if airdrop exists in database
      const airdropResult = await db
        .select()
        .from(airdrops)
        .where(eq(airdrops.userId, userId))
        .limit(1);

      if (airdropResult.length === 0) {
        return res.status(404).json({ error: "Airdrop not found" });
      }

      const airdrop = airdropResult[0];
      if (airdrop.isClaimed) {
        return res.status(400).json({ error: "Airdrop already claimed" });
      }

      // Update airdrop in database directly
      const updatedAirdrop = await db
        .update(airdrops)
        .set({
          isClaimed: true,
          claimedAt: new Date(),
        })
        .where(eq(airdrops.id, airdrop.id))
        .returning();

      console.log("✅ Database updated: Airdrop marked as claimed for user:", userId);

      res.json({ 
        message: "Airdrop claimed successfully", 
        airdrop: updatedAirdrop[0] 
      });
    } catch (error) {
      console.error("❌ Error claiming airdrop:", error);
      res.status(500).json({ error: "Failed to claim airdrop" });
    }
  });

  // Get claimed airdrop amount by wallet address
  app.get("/api/airdrops/claimed/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      // Find user by wallet address and get their claimed airdrop amount
      const userResult = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.walletAddress, walletAddress))
        .limit(1);

      if (userResult.length === 0) {
        return res.json({ claimedAmount: "0" }); // No user found, no claimed tokens
      }

      const userId = userResult[0].id;

      // Get claimed airdrop amount from database
      const airdropResult = await db
        .select({
          amount: airdrops.amount,
          isClaimed: airdrops.isClaimed
        })
        .from(airdrops)
        .where(eq(airdrops.userId, userId))
        .limit(1);

      const claimedAmount = (airdropResult.length > 0 && airdropResult[0].isClaimed) 
        ? airdropResult[0].amount 
        : "0";

      res.json({ claimedAmount });
    } catch (error) {
      console.error("Error fetching claimed airdrop amount:", error);
      res.status(500).json({ error: "Failed to get claimed airdrop amount" });
    }
  });

  // Get referral stats
  app.get("/api/users/:userId/referrals", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const referralCount = await storage.getReferralCount(user.referralCode);
      const referralEarnings = referralCount * 50; // 50 MEMES per referral

      res.json({
        referralCode: user.referralCode,
        referralCount,
        referralEarnings,
        referralLink: `${process.env.FRONTEND_URL || 'http://localhost:5000'}/dashboard?ref=${user.walletAddress || user.referralCode}`,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get referral stats" });
    }
  });

  // Get staking pools
  app.get("/api/staking/pools", async (req, res) => {
    try {
      const pools = await storage.getAllStakingPools();
      res.json(pools);
    } catch (error) {
      res.status(500).json({ error: "Failed to get staking pools" });
    }
  });

  // Get user stakes
  app.get("/api/users/:userId/stakes", async (req, res) => {
    try {
      const stakes = await storage.getUserStakes(req.params.userId);
      res.json(stakes);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user stakes" });
    }
  });

  // Get referral count by wallet address from users table
  app.get("/api/referrals/count/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      // Count how many users have this wallet as referrer (case-insensitive)
      const result = await db
        .select({ count: count() })
        .from(users)
        .where(eq(users.referredBy, walletAddress.toLowerCase()));

      const referralCount = result[0]?.count || 0;

      res.json({ 
        walletAddress,
        referralCount: Number(referralCount)
      });
    } catch (error) {
      console.error("Error getting referral count:", error);
      res.status(500).json({ error: "Failed to get referral count" });
    }
  });

  // Get user status by wallet address endpoint
  app.get("/api/users/status/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      // Query database for user status and airdrop claim status
      const result = await db
        .select({
          userId: users.id,
          isExported: users.exported,
          isEmailVerified: users.isEmailVerified,
          email: users.email
        })
        .from(users)
        .where(eq(users.walletAddress, walletAddress.toLowerCase()))
        .limit(1);

      if (result.length === 0) {
        return res.json({ 
          exists: false, 
          isExported: false, 
          isEmailVerified: false,
          hasClaimedAirdrop: false
        });
      }

      const user = result[0];

      // Check if user has claimed their airdrop
      const airdropResult = await db
        .select({
          isClaimed: airdrops.isClaimed
        })
        .from(airdrops)
        .where(eq(airdrops.userId, user.userId))
        .limit(1);

      const hasClaimedAirdrop = airdropResult.length > 0 && airdropResult[0].isClaimed;

      res.json({ 
        exists: true,
        userId: user.userId,
        isExported: user.isExported,
        isEmailVerified: user.isEmailVerified,
        email: user.email,
        hasClaimedAirdrop
      });
    } catch (error) {
      console.error("Error getting user status:", error);
      res.status(500).json({ error: "Failed to get user status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
