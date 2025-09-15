import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { insertUserSchema, insertUserTaskSchema, insertAirdropSchema, insertAirdropListSchema, users, airdropList } from "@shared/schema";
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

      // Create airdrop entry
      const existingAirdrop = await storage.getUserAirdrop(user.id);
      if (!existingAirdrop) {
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

      // Create airdrop_list entry if wallet address is provided
      if (walletAddress && updatedUser) {
        try {
          await storage.createAirdropListEntry({
            emailAdd: updatedUser.email,
            userWallet: walletAddress,
            referrer: referrer || null,
            exported: false,
          });
          console.log(`Added airdrop_list entry for ${updatedUser.email} with wallet ${walletAddress} and referrer ${referrer || 'none'}`);
        } catch (error) {
          console.error("Error adding to airdrop_list during verification:", error);
          // Don't fail the entire verification process
        }
      }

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

  // Update user wallet address
  app.post("/api/users/:userId/wallet", async (req, res) => {
    try {
      const { userId } = req.params;
      const { walletAddress } = req.body;
      
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isEmailVerified) {
        return res.status(400).json({ error: "Email must be verified first" });
      }

      // Update user wallet address
      const updatedUser = await storage.updateUser(userId, { walletAddress });
      
      if (updatedUser) {
        // Create airdrop list entry when wallet is connected
        try {
          await storage.createAirdropListEntry({
            emailAdd: updatedUser.email,
            userWallet: walletAddress,
            referrer: updatedUser.referredBy || null,
            exported: false,
          });
          console.log(`Added airdrop_list entry for ${updatedUser.email} with wallet ${walletAddress}`);
        } catch (error) {
          console.error("Error adding to airdrop_list:", error);
          // Don't fail the entire wallet update process
        }
      }

      res.json({ message: "Wallet address updated successfully", user: updatedUser });
    } catch (error) {
      res.status(500).json({ error: "Failed to update wallet address" });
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
      
      const user = await storage.getUser(userId);
      if (!user || !user.isEmailVerified) {
        return res.status(400).json({ error: "Email not verified" });
      }

      const userTasks = await storage.getUserTasks(userId);
      const allTasksCompleted = userTasks.every(ut => ut.isCompleted);
      
      if (!allTasksCompleted) {
        return res.status(400).json({ error: "Not all tasks completed" });
      }

      const airdrop = await storage.getUserAirdrop(userId);
      if (!airdrop) {
        return res.status(404).json({ error: "Airdrop not found" });
      }

      if (airdrop.isClaimed) {
        return res.status(400).json({ error: "Airdrop already claimed" });
      }

      const updatedAirdrop = await storage.updateAirdrop(airdrop.id, {
        isClaimed: true,
        claimedAt: new Date(),
      });

      res.json({ message: "Airdrop claimed successfully", airdrop: updatedAirdrop });
    } catch (error) {
      res.status(500).json({ error: "Failed to claim airdrop" });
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

  // Get referral count by wallet address from airdrop_list table
  app.get("/api/referrals/count/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress) {
        return res.status(400).json({ error: "Wallet address is required" });
      }

      // Count how many entries in airdrop_list have this wallet as referrer
      const result = await db
        .select({ count: count() })
        .from(airdropList)
        .where(eq(airdropList.referrer, walletAddress));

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

  const httpServer = createServer(app);
  return httpServer;
}
