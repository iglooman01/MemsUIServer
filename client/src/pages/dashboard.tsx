import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Copy, Clock, Lock, Check, Twitter, MessageCircle, Youtube } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import CountdownTimer from "@/components/countdown-timer";
import Stepper from "@/components/stepper";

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
  const { data: airdrop } = useQuery({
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
  const { data: referralStats } = useQuery({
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
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Countdown Timer */}
      <CountdownTimer targetTimestamp={countdownTarget} />
      
      {/* Progress Stepper */}
      <Stepper currentStep={currentStep} completedSteps={completedSteps} />
      
      {/* Email Verification Section */}
      <section className="glass-effect rounded-2xl p-6 mb-8">
        <h2 className="text-2xl font-semibold text-cyan-300 mb-6">
          Complete Your Email Verification
        </h2>
        
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <input
              type="email"
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
              placeholder="you@memestake.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!!currentUser?.isEmailVerified}
              data-testid="input-email"
            />
          </div>
          <button
            onClick={handleSendOtp}
            disabled={sendOtpMutation.isPending || !!currentUser?.isEmailVerified}
            className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-black hover:bg-cyan-300 transition-colors disabled:opacity-50"
            data-testid="button-send-otp"
          >
            {sendOtpMutation.isPending ? "Sending..." : "Get OTP"}
          </button>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3 mt-4">
          <div className="md:col-span-2">
            <input
              type="text"
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              disabled={!!currentUser?.isEmailVerified}
              data-testid="input-otp"
            />
          </div>
          <button
            onClick={handleVerifyOtp}
            disabled={verifyOtpMutation.isPending || !!currentUser?.isEmailVerified}
            className="rounded-xl border border-cyan-400 px-6 py-3 text-cyan-300 hover:bg-cyan-400/10 transition-colors disabled:opacity-50"
            data-testid="button-verify-otp"
          >
            {verifyOtpMutation.isPending ? "Verifying..." : "Submit OTP"}
          </button>
        </div>
        
        {currentUser?.isEmailVerified && (
          <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-emerald-200">
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-emerald-400" />
              Your email is verified successfully.
            </div>
          </div>
        )}
      </section>

      {/* Tasks Section */}
      <section className="glass-effect rounded-2xl p-6 mb-8">
        <h2 className="text-2xl font-semibold text-cyan-300 mb-6">
          Complete Your Tasks
        </h2>
        
        {!currentUser?.isEmailVerified && (
          <div className="mt-3 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white/70 mb-4">
            Verify email to unlock tasks.
          </div>
        )}
        
        <div className={`space-y-4 ${!currentUser?.isEmailVerified ? 'opacity-40 pointer-events-none' : ''}`}>
          {userTasks.map((userTask) => (
            <div
              key={userTask.id}
              className="rounded-xl border border-white/10 bg-[#0B1020] p-4"
              data-testid={`task-${userTask.task.platform}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                    {getPlatformIcon(userTask.task.platform)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{userTask.task.name}</div>
                    <div className="text-sm text-white/60">
                      {userTask.task.platform} task
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleCompleteTask(userTask.taskId)}
                  disabled={userTask.isCompleted || completeTaskMutation.isPending}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    userTask.isCompleted
                      ? 'bg-emerald-500 text-black'
                      : 'bg-cyan-400 text-black hover:bg-cyan-300'
                  } disabled:opacity-50`}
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
      <section className="mb-8">
        {eligible && !airdrop?.isClaimed ? (
          <div className="glass-effect rounded-2xl bg-emerald-500/10 p-8 text-center">
            <p className="mb-4 text-lg">🎉 Congratulations! You are eligible for claiming airdrop</p>
            <button
              onClick={() => currentUser && claimAirdropMutation.mutate(currentUser.id)}
              disabled={claimAirdropMutation.isPending}
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 font-semibold text-black hover:opacity-90 transition-opacity disabled:opacity-50"
              data-testid="button-claim-airdrop"
            >
              {claimAirdropMutation.isPending ? "Claiming..." : "Claim Airdrop"}
            </button>
          </div>
        ) : (
          <div className="glass-effect rounded-2xl p-6 text-center text-white/70">
            {airdrop?.isClaimed ? (
              <div>
                <Check className="w-12 h-12 mx-auto text-emerald-400 mb-3" />
                Airdrop claimed successfully! Enjoy your rewards!
              </div>
            ) : (
              <div>
                <Lock className="w-12 h-12 mx-auto text-white/40 mb-3" />
                Finish all tasks to unlock claiming.
              </div>
            )}
          </div>
        )}
      </section>

      {/* Referrals Section */}
      <section id="referrals" className="glass-effect rounded-2xl p-6 mb-8">
        <h2 className="text-2xl font-semibold text-cyan-300 mb-6">Referrals</h2>
        
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="block text-sm text-white/70 mb-2">Your referral link</label>
            <div className="flex gap-3">
              <input
                type="text"
                readOnly
                value={referralStats?.referralLink || ""}
                className="flex-1 rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-white/80 focus:outline-none"
                data-testid="input-referral-link"
              />
              <button
                onClick={handleCopyReferralLink}
                className="rounded-xl border border-cyan-400 px-6 py-3 text-cyan-300 hover:bg-cyan-400/10 transition-colors flex items-center gap-2"
                data-testid="button-copy-referral"
              >
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>
          
          <div className="rounded-xl border border-white/10 bg-[#0B1020] p-6">
            <div className="text-center">
              <div className="text-sm text-white/70 mb-1">Referral Count</div>
              <div className="text-3xl font-bold text-cyan-400" data-testid="referral-count">
                {referralStats?.referralCount || 0}
              </div>
              
              <div className="mt-4 text-sm text-white/70 mb-1">Referral Earnings</div>
              <div className="text-3xl font-bold text-emerald-400" data-testid="referral-earnings">
                {referralStats?.referralEarnings || 0} MEME
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Wallet & Staking Placeholder */}
      <section id="staking" className="grid gap-6 lg:grid-cols-3 mb-8">
        <div className="glass-effect rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">My Wallet</h3>
          <div className="text-sm text-white/60 mb-6">Connect wallet to view balances</div>
          
          <button className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-3 font-semibold text-black hover:opacity-90 transition-opacity">
            Connect Wallet
          </button>
        </div>
        
        <div className="lg:col-span-2 glass-effect rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Staking Pools</h3>
          
          <div className="text-center text-white/70 py-8">
            <Lock className="w-12 h-12 mx-auto mb-3 text-white/40" />
            Connect your wallet to access staking pools
          </div>
        </div>
      </section>
    </main>
  );
}
