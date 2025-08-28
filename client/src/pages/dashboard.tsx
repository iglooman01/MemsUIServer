import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Copy, Clock, Lock, Check, Twitter, MessageCircle, Youtube, ExternalLink, Gift } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import CountdownTimer from "@/components/countdown-timer";
import Stepper from "@/components/stepper";
import { classNames } from "@/lib/utils";

interface User {
  id: string;
  email: string;
  isEmailVerified: boolean;
  emailVerifiedAt: string | null;
  referralCode: string;
}

interface TaskWithUserTask {
  id: string;
  userId: string;
  taskId: string;
  isCompleted: boolean;
  task: {
    id: string;
    name: string;
    platform: string;
    url: string;
  };
}

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Send OTP mutation
  const sendOtpMutation = useMutation({
    mutationFn: async (email: string) => {
      const response = await apiRequest("POST", "/api/auth/send-otp", { email });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "OTP Sent",
        description: "Check your email for the verification code.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send OTP. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Verify OTP mutation
  const verifyOtpMutation = useMutation({
    mutationFn: async ({ email, otp }: { email: string; otp: string }) => {
      const response = await apiRequest("POST", "/api/auth/verify-otp", { email, otp });
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentUser(data.user);
      toast({
        title: "Email Verified",
        description: "Your email has been verified successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", data.user.id, "tasks"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Invalid OTP. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get user tasks
  const { data: userTasks = [] } = useQuery<TaskWithUserTask[]>({
    queryKey: ["/api/users", currentUser?.id, "tasks"],
    enabled: !!currentUser?.id,
  });

  // Complete task mutation
  const completeTaskMutation = useMutation({
    mutationFn: async ({ userId, taskId }: { userId: string; taskId: string }) => {
      const response = await apiRequest("POST", `/api/users/${userId}/tasks/${taskId}/complete`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Task Completed",
        description: "Great job! Task completed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "tasks"] });
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to complete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get user airdrop
  const { data: airdrop } = useQuery<{
    id: string;
    userId: string;
    amount: string;
    tokenSymbol: string;
    isClaimed: boolean;
    claimedAt: string | null;
  }>({
    queryKey: ["/api/users", currentUser?.id, "airdrop"],
    enabled: !!currentUser?.id,
  });

  // Claim airdrop mutation
  const claimAirdropMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest("POST", `/api/users/${userId}/airdrop/claim`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Airdrop Claimed!",
        description: "Congratulations! Your airdrop has been claimed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "airdrop"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to claim airdrop. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get referral stats
  const { data: referralStats } = useQuery<{
    referralCode: string;
    referralCount: number;
    referralEarnings: number;
    referralLink: string;
  }>({
    queryKey: ["/api/users", currentUser?.id, "referrals"],
    enabled: !!currentUser?.id,
  });

  // Calculate stepper state
  const allTasksCompleted = useMemo(() => {
    return userTasks.length > 0 && userTasks.every(ut => ut.isCompleted);
  }, [userTasks]);

  const eligible = currentUser?.isEmailVerified && allTasksCompleted && !airdrop?.isClaimed;
  const currentStep = !currentUser?.isEmailVerified ? 1 : !allTasksCompleted ? 2 : 3;
  const completedSteps = [
    !!currentUser?.isEmailVerified,
    allTasksCompleted,
    !!airdrop?.isClaimed
  ];

  // Calculate countdown target (48 hours after email verification)
  const countdownTarget = currentUser?.emailVerifiedAt 
    ? new Date(currentUser.emailVerifiedAt).getTime() + (48 * 60 * 60 * 1000)
    : null;

  const handleSendOtp = () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }
    sendOtpMutation.mutate(email);
  };

  const handleVerifyOtp = () => {
    if (!otp || otp.length < 4) {
      toast({
        title: "Error", 
        description: "Please enter a valid OTP.",
        variant: "destructive",
      });
      return;
    }
    verifyOtpMutation.mutate({ email, otp });
  };

  const handleCompleteTask = (taskId: string) => {
    if (!currentUser) return;
    // Open task URL in new tab
    const task = userTasks.find(ut => ut.taskId === taskId)?.task;
    if (task?.url) {
      window.open(task.url, '_blank');
    }
    completeTaskMutation.mutate({ userId: currentUser.id, taskId });
  };

  const handleCopyReferralLink = () => {
    if (referralStats?.referralLink) {
      navigator.clipboard.writeText(referralStats.referralLink);
      toast({
        title: "Copied!",
        description: "Referral link copied to clipboard.",
      });
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'twitter':
        return <Twitter className="w-4 h-4 text-white" />;
      case 'discord':
        return <MessageCircle className="w-4 h-4 text-white" />;
      case 'telegram':
        return <MessageCircle className="w-4 h-4 text-white" />;
      case 'youtube':
        return <Youtube className="w-4 h-4 text-white" />;
      default:
        return <div className="w-4 h-4 bg-white/10 rounded" />;
    }
  };

  return (
    <main className="min-h-screen gradient-bg px-4 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Countdown Timer */}
        <CountdownTimer targetTimestamp={countdownTarget} />
        
        {/* Progress Stepper */}
        <Stepper currentStep={currentStep} completedSteps={completedSteps} />
        
        {/* Email Verification Section */}
        <section className="glass-effect rounded-2xl p-6 mb-8 backdrop-blur">
          <h2 className="text-xl font-semibold text-cyan-300 mb-4">
            Complete Your Email Verification
          </h2>
        
        <div className="mt-4 grid gap-3 md:grid-cols-3 md:items-end">
          <input 
            type="email" 
            className="rounded-xl border border-white/10 bg-[#0B1020] px-3 py-2 md:col-span-2 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none" 
            placeholder="you@memestake.io" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            disabled={!!currentUser?.isEmailVerified}
            data-testid="input-email"
          />
          <button 
            onClick={handleSendOtp}
            disabled={sendOtpMutation.isPending || !!currentUser?.isEmailVerified}
            className="rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-black hover:bg-cyan-300 transition-colors disabled:opacity-50"
            data-testid="button-send-otp"
          >
            {sendOtpMutation.isPending ? "Sending..." : sendOtpMutation.isSuccess ? "Resend OTP" : "Get OTP"}
          </button>
          <input 
            className="rounded-xl border border-white/10 bg-[#0B1020] px-3 py-2 md:col-span-2 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none" 
            placeholder="Enter OTP" 
            value={otp} 
            onChange={(e) => setOtp(e.target.value)}
            disabled={!!currentUser?.isEmailVerified}
            data-testid="input-otp"
          />
          <button 
            onClick={handleVerifyOtp}
            disabled={verifyOtpMutation.isPending || !!currentUser?.isEmailVerified}
            className="rounded-xl border border-cyan-400 px-4 py-2 hover:bg-cyan-400/10 text-cyan-300 transition-colors disabled:opacity-50"
            data-testid="button-verify-otp"
          >
            {verifyOtpMutation.isPending ? "Verifying..." : "Submit OTP"}
          </button>
        </div>
        
        {currentUser?.isEmailVerified && (
          <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-emerald-200">
            ✅ Your email is verified successfully.
          </div>
        )}
      </section>

      {/* Tasks Section */}
      <section className="mt-6 glass-effect rounded-2xl p-6 backdrop-blur mb-8">
        <h2 className="text-xl font-semibold text-cyan-300 mb-4">Complete Your Tasks</h2>
        {!currentUser?.isEmailVerified && (
          <div className="mt-3 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white/70 mb-4">
            Verify email to unlock tasks.
          </div>
        )}
        <div className={classNames("mt-4 space-y-3", !currentUser?.isEmailVerified && "opacity-40 pointer-events-none select-none")}>            
          {userTasks.map((userTask) => (
            <div 
              key={userTask.id} 
              className="task-card rounded-xl border border-white/10 bg-[#0B1020] p-4"
              data-testid={`task-${userTask.task.platform}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                    {getPlatformIcon(userTask.task.platform)}
                  </div>
                  <span className="font-medium">{userTask.task.name}</span>
                </div>
                <button 
                  onClick={() => handleCompleteTask(userTask.taskId)} 
                  disabled={userTask.isCompleted || completeTaskMutation.isPending} 
                  className={classNames(
                    "rounded-lg px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60",
                    userTask.isCompleted 
                      ? "bg-emerald-500 text-black" 
                      : "bg-cyan-400 text-black hover:bg-cyan-300"
                  )}
                  data-testid={`button-task-${userTask.task.platform}`}
                >
                  {userTask.isCompleted ? "Completed" : "Pending: Click Here"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Claim Section */}
      <section className="mt-6">
        {eligible && !airdrop?.isClaimed ? (
          <div className="rounded-2xl bg-emerald-500/10 p-6 text-center glass-effect">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Gift className="w-8 h-8 text-emerald-400" />
              <p className="text-lg">🎉 Congratulations! You are eligible for claiming airdrop</p>
            </div>
            <button 
              onClick={() => currentUser && claimAirdropMutation.mutate(currentUser.id)}
              disabled={claimAirdropMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 font-semibold text-black hover:opacity-90 transition-opacity cyber-glow disabled:opacity-50"
              data-testid="button-claim-airdrop"
            >
              {claimAirdropMutation.isPending ? "Claiming..." : "Claim Airdrop"}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl glass-effect p-6 text-center text-white/70">
            {airdrop?.isClaimed ? (
              <div>
                <Check className="w-12 h-12 mx-auto text-emerald-400 mb-3" />
                <p>Airdrop claimed successfully! Enjoy your rewards!</p>
              </div>
            ) : (
              <div>
                <Lock className="w-12 h-12 mx-auto text-white/40 mb-3" />
                <p>Finish all tasks to unlock claiming.</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Referrals Section */}
      <section id="referrals" className="mt-6 glass-effect rounded-2xl p-6 backdrop-blur mb-8">
        <h2 className="text-xl font-semibold text-cyan-300 mb-4">Referrals</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm text-white/70">Your referral link</label>
            <div className="flex gap-2">
              <input 
                readOnly 
                value={referralStats?.referralLink || `${window.location.origin}/?ref=YOURCODE`} 
                className="flex-1 rounded-xl border border-white/10 bg-[#0B1020] px-3 py-2 text-white/80 focus:outline-none" 
                data-testid="input-referral-link"
              />
              <button 
                onClick={handleCopyReferralLink} 
                className="rounded-xl border border-cyan-400 px-4 py-2 hover:bg-cyan-400/10 text-cyan-300 transition-colors flex items-center gap-2"
                data-testid="button-copy-referral"
              >
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0B1020] p-4">
            <div className="text-sm text-white/70">Referral Count</div>
            <div className="text-2xl font-bold text-cyan-400" data-testid="referral-count">
              {referralStats?.referralCount || 0}
            </div>
            <div className="mt-3 text-sm text-white/70">Referral Earnings</div>
            <div className="text-2xl font-bold text-emerald-400" data-testid="referral-earnings">
              {referralStats?.referralEarnings || 0} MEME
            </div>
          </div>
        </div>
      </section>

      {/* Wallet + Staking after referrals */}
      <section className="mt-6 grid gap-6 md:grid-cols-3 mb-8">
        <div className="glass-effect rounded-2xl p-6 backdrop-blur">
          <h3 className="text-xl font-semibold">My Wallet</h3>
          <div className="mt-2 text-sm text-white/70">0x12...45AB</div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between"><span>DOGE</span><span>10,000</span></div>
            <div className="flex items-center justify-between"><span>SHIB</span><span>20,000</span></div>
            <div className="flex items-center justify-between"><span>PEPE</span><span>50,000</span></div>
          </div>
        </div>
        <div className="glass-effect rounded-2xl p-6 backdrop-blur">
          <h3 className="text-xl font-semibold">Staking Pool</h3>
          <div className="mt-2 text-sm text-white/70">DOGE Pool - 47% APY</div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center justify-between"><span>Staked</span><span>5,000 DOGE</span></div>
            <div className="flex items-center justify-between"><span>Rewards</span><span>234 DOGE</span></div>
          </div>
          <div className="mt-4 flex gap-3">
            <button className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-black hover:bg-emerald-400 flex-1">Stake More</button>
            <button className="rounded-xl bg-indigo-500/80 px-4 py-2 font-semibold text-white hover:bg-indigo-500 flex-1">Claim Rewards</button>
          </div>
        </div>
        <div className="glass-effect rounded-2xl p-6 backdrop-blur">
          <h3 className="text-xl font-semibold">Meme Airdrop</h3>
          <ul className="mt-2 space-y-2 text-sm">
            <li className="flex items-center justify-between"><span>Join Telegram</span><span className="text-white/60">{userTasks.find(t => t.task.platform === 'telegram')?.isCompleted ? '1/1' : '0/1'}</span></li>
            <li className="flex items-center justify-between"><span>Follow on Twitter</span><span className="text-white/60">{userTasks.find(t => t.task.platform === 'twitter')?.isCompleted ? '1/1' : '0/1'}</span></li>
            <li className="flex items-center justify-between"><span>Join Discord</span><span className="text-white/60">{userTasks.find(t => t.task.platform === 'discord')?.isCompleted ? '1/1' : '0/1'}</span></li>
          </ul>
        </div>
      </section>
      </div>
    </main>
  );
}
