import { 
  type User, 
  type InsertUser,
  type Task,
  type InsertTask,
  type UserTask,
  type InsertUserTask,
  type Airdrop,
  type InsertAirdrop,
  type StakingPool,
  type InsertStakingPool,
  type UserStake,
  type InsertUserStake,
  users
} from "@shared/schema";
import { randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, inArray, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByReferralCode(referralCode: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Task operations
  getAllTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;

  // User task operations
  getUserTasks(userId: string): Promise<(UserTask & { task: Task })[]>;
  getUserTask(userId: string, taskId: string): Promise<UserTask | undefined>;
  createUserTask(userTask: InsertUserTask): Promise<UserTask>;
  updateUserTask(id: string, updates: Partial<UserTask>): Promise<UserTask | undefined>;

  // Airdrop operations
  getUserAirdrop(userId: string): Promise<Airdrop | undefined>;
  createAirdrop(airdrop: InsertAirdrop): Promise<Airdrop>;
  updateAirdrop(id: string, updates: Partial<Airdrop>): Promise<Airdrop | undefined>;

  // Staking operations
  getAllStakingPools(): Promise<StakingPool[]>;
  getUserStakes(userId: string): Promise<(UserStake & { pool: StakingPool })[]>;
  createUserStake(userStake: InsertUserStake): Promise<UserStake>;
  updateUserStake(id: string, updates: Partial<UserStake>): Promise<UserStake | undefined>;

  // Referral operations
  getReferralCount(referralCode: string): Promise<number>;

  // User-based export operations (using users table)
  getUnexportedUsers(limit: number): Promise<User[]>;
  markUsersAsExported(userIds: string[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private tasks: Map<string, Task>;
  private userTasks: Map<string, UserTask>;
  private airdrops: Map<string, Airdrop>;
  private stakingPools: Map<string, StakingPool>;
  private userStakes: Map<string, UserStake>;
  private db: any;

  constructor() {
    this.users = new Map();
    this.tasks = new Map();
    this.userTasks = new Map();
    this.airdrops = new Map();
    this.stakingPools = new Map();
    this.userStakes = new Map();

    // Initialize database connection
    const sql = neon(process.env.DATABASE_URL!);
    this.db = drizzle(sql);

    // Initialize with default tasks
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    const defaultTasks = [
      {
        id: randomUUID(),
        name: "Follow on Twitter",
        platform: "twitter",
        url: "https://twitter.com/memestake",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Join Discord",
        platform: "discord",
        url: "https://discord.gg/memestake",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Join Telegram",
        platform: "telegram",
        url: "https://t.me/memestake",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Subscribe YouTube",
        platform: "youtube",
        url: "https://youtube.com/@memestake",
        isActive: true,
        createdAt: new Date(),
      },
    ];

    defaultTasks.forEach(task => {
      this.tasks.set(task.id, task);
    });

    // Initialize default staking pools
    const defaultPools = [
      {
        id: randomUUID(),
        name: "DOGE Pool",
        tokenSymbol: "DOGE",
        apy: 47,
        totalStaked: "1000000",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "PEPE Pool", 
        tokenSymbol: "PEPE",
        apy: 63,
        totalStaked: "5000000",
        isActive: true,
        createdAt: new Date(),
      },
    ];

    defaultPools.forEach(pool => {
      this.stakingPools.set(pool.id, pool);
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByReferralCode(referralCode: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.referralCode === referralCode);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
      isEmailVerified: insertUser.isEmailVerified || false,
      emailVerifiedAt: insertUser.emailVerifiedAt || null,
      otpCode: insertUser.otpCode || null,
      otpExpiresAt: insertUser.otpExpiresAt || null,
      referredBy: insertUser.referredBy || null,
      walletAddress: insertUser.walletAddress || null,
      exported: false,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Task operations
  async getAllTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.isActive);
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      ...insertTask,
      id,
      createdAt: new Date(),
      isActive: insertTask.isActive !== undefined ? insertTask.isActive : true,
    };
    this.tasks.set(id, task);
    return task;
  }

  // User task operations
  async getUserTasks(userId: string): Promise<(UserTask & { task: Task })[]> {
    const userTasksArray = Array.from(this.userTasks.values())
      .filter(userTask => userTask.userId === userId);
    
    return userTasksArray.map(userTask => {
      const task = this.tasks.get(userTask.taskId);
      return {
        ...userTask,
        task: task!
      };
    });
  }

  async getUserTask(userId: string, taskId: string): Promise<UserTask | undefined> {
    return Array.from(this.userTasks.values())
      .find(userTask => userTask.userId === userId && userTask.taskId === taskId);
  }

  async createUserTask(insertUserTask: InsertUserTask): Promise<UserTask> {
    const id = randomUUID();
    const userTask: UserTask = {
      ...insertUserTask,
      id,
      createdAt: new Date(),
      isCompleted: insertUserTask.isCompleted || false,
      completedAt: insertUserTask.completedAt || null,
    };
    this.userTasks.set(id, userTask);
    return userTask;
  }

  async updateUserTask(id: string, updates: Partial<UserTask>): Promise<UserTask | undefined> {
    const userTask = this.userTasks.get(id);
    if (!userTask) return undefined;
    
    const updatedUserTask = { ...userTask, ...updates };
    this.userTasks.set(id, updatedUserTask);
    return updatedUserTask;
  }

  // Airdrop operations
  async getUserAirdrop(userId: string): Promise<Airdrop | undefined> {
    return Array.from(this.airdrops.values()).find(airdrop => airdrop.userId === userId);
  }

  async createAirdrop(insertAirdrop: InsertAirdrop): Promise<Airdrop> {
    const id = randomUUID();
    const airdrop: Airdrop = {
      ...insertAirdrop,
      id,
      createdAt: new Date(),
      isClaimed: insertAirdrop.isClaimed || false,
      tokenSymbol: insertAirdrop.tokenSymbol || "MEMES",
      claimedAt: insertAirdrop.claimedAt || null,
    };
    this.airdrops.set(id, airdrop);
    return airdrop;
  }

  async updateAirdrop(id: string, updates: Partial<Airdrop>): Promise<Airdrop | undefined> {
    const airdrop = this.airdrops.get(id);
    if (!airdrop) return undefined;
    
    const updatedAirdrop = { ...airdrop, ...updates };
    this.airdrops.set(id, updatedAirdrop);
    return updatedAirdrop;
  }

  // Staking operations
  async getAllStakingPools(): Promise<StakingPool[]> {
    return Array.from(this.stakingPools.values()).filter(pool => pool.isActive);
  }

  async getUserStakes(userId: string): Promise<(UserStake & { pool: StakingPool })[]> {
    const userStakesArray = Array.from(this.userStakes.values())
      .filter(userStake => userStake.userId === userId);
    
    return userStakesArray.map(userStake => {
      const pool = this.stakingPools.get(userStake.poolId);
      return {
        ...userStake,
        pool: pool!
      };
    });
  }

  async createUserStake(insertUserStake: InsertUserStake): Promise<UserStake> {
    const id = randomUUID();
    const userStake: UserStake = {
      ...insertUserStake,
      id,
      createdAt: new Date(),
      rewardsClaimed: insertUserStake.rewardsClaimed || "0",
      lastRewardClaimedAt: insertUserStake.lastRewardClaimedAt || null,
    };
    this.userStakes.set(id, userStake);
    return userStake;
  }

  async updateUserStake(id: string, updates: Partial<UserStake>): Promise<UserStake | undefined> {
    const userStake = this.userStakes.get(id);
    if (!userStake) return undefined;
    
    const updatedUserStake = { ...userStake, ...updates };
    this.userStakes.set(id, updatedUserStake);
    return updatedUserStake;
  }

  // Referral operations
  async getReferralCount(referralCode: string): Promise<number> {
    return Array.from(this.users.values())
      .filter(user => user.referredBy === referralCode).length;
  }

  // User-based export operations - Use database
  async getUnexportedUsers(limit: number): Promise<User[]> {
    try {
      const result = await this.db
        .select()
        .from(users)
        .where(
          and(
            eq(users.exported, false),
            eq(users.isEmailVerified, true),
            // Only include users with wallet addresses
            sql`${users.walletAddress} IS NOT NULL`
          )
        )
        .limit(limit);

      return result;
    } catch (error) {
      console.error("Error getting unexported users:", error);
      return [];
    }
  }

  async markUsersAsExported(userIds: string[]): Promise<void> {
    try {
      if (userIds.length === 0) return;

      await this.db
        .update(users)
        .set({ exported: true })
        .where(inArray(users.id, userIds));

    } catch (error) {
      console.error("Error marking users as exported:", error);
      throw error;
    }
  }
}

export const storage = new MemStorage();
