import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  isEmailVerified: boolean("is_email_verified").default(false),
  emailVerifiedAt: timestamp("email_verified_at"),
  otpCode: text("otp_code"),
  otpExpiresAt: timestamp("otp_expires_at"),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: text("referred_by"),
  walletAddress: text("wallet_address"),
  exported: boolean("exported").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  platform: text("platform").notNull(), // twitter, discord, telegram, youtube
  url: text("url").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userTasks = pgTable("user_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id),
  taskId: text("task_id").notNull().references(() => tasks.id),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const airdrops = pgTable("airdrops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id),
  amount: text("amount").notNull(), // Using text for large numbers
  tokenSymbol: text("token_symbol").default("MEMES"),
  isClaimed: boolean("is_claimed").default(false),
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const stakingPools = pgTable("staking_pools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  tokenSymbol: text("token_symbol").notNull(),
  apy: integer("apy").notNull(), // APY in percentage
  totalStaked: text("total_staked").default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userStakes = pgTable("user_stakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id),
  poolId: text("pool_id").notNull().references(() => stakingPools.id),
  amount: text("amount").notNull(),
  rewardsClaimed: text("rewards_claimed").default("0"),
  lastRewardClaimedAt: timestamp("last_reward_claimed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const airdropList = pgTable("airdrop_list", {
  id: serial("id").primaryKey(),
  emailAdd: varchar("emailAdd", { length: 100 }).notNull(),
  userWallet: varchar("userWallet", { length: 100 }).notNull().unique(),
  referrer: varchar("referrer", { length: 100 }),
  exported: boolean("exported").default(false),
  exporting: boolean("exporting").default(false),
  creattime: timestamp("creattime").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertUserTaskSchema = createInsertSchema(userTasks).omit({
  id: true,
  createdAt: true,
});

export const insertAirdropSchema = createInsertSchema(airdrops).omit({
  id: true,
  createdAt: true,
});

export const insertStakingPoolSchema = createInsertSchema(stakingPools).omit({
  id: true,
  createdAt: true,
});

export const insertUserStakeSchema = createInsertSchema(userStakes).omit({
  id: true,
  createdAt: true,
});

export const insertAirdropListSchema = createInsertSchema(airdropList).omit({
  id: true,
  creattime: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type InsertUserTask = z.infer<typeof insertUserTaskSchema>;
export type InsertAirdrop = z.infer<typeof insertAirdropSchema>;
export type InsertStakingPool = z.infer<typeof insertStakingPoolSchema>;
export type InsertUserStake = z.infer<typeof insertUserStakeSchema>;
export type InsertAirdropList = z.infer<typeof insertAirdropListSchema>;

export type User = typeof users.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type UserTask = typeof userTasks.$inferSelect;
export type Airdrop = typeof airdrops.$inferSelect;
export type StakingPool = typeof stakingPools.$inferSelect;
export type UserStake = typeof userStakes.$inferSelect;
export type AirdropList = typeof airdropList.$inferSelect;
