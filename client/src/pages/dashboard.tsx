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
      <div className="mx-auto max-w-4xl">
        {/* Timer Pill - Centered */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-6 py-3 text-cyan-200">
            <span>⏱</span>
            <span className="font-semibold">Time Left: 12d 04h 32m 11s</span>
          </div>
        </div>
        
        {/* Email Verification Section */}
        <section className="glass-effect rounded-2xl p-6 mb-6 backdrop-blur border border-white/10">
          <h2 className="text-xl font-semibold text-white mb-6">
            Complete Your Email Verification
          </h2>
          
          {/* Email Input - Full Width */}
          <div className="mb-4">
            <input 
              type="email" 
              className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none" 
              placeholder="Enter your email address" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              disabled={!!currentUser?.isEmailVerified}
              data-testid="input-email"
            />
          </div>
          
          {/* OTP Row */}
          <div className="flex gap-3 mb-4">
            <input 
              className="flex-1 rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-white placeholder-white/50 focus:border-cyan-400/50 focus:outline-none" 
              placeholder="Enter OTP" 
              value={otp} 
              onChange={(e) => setOtp(e.target.value)}
              disabled={!!currentUser?.isEmailVerified}
              data-testid="input-otp"
            />
            <button 
              onClick={handleVerifyOtp}
              disabled={verifyOtpMutation.isPending || !!currentUser?.isEmailVerified}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              data-testid="button-verify-otp"
            >
              Submit
            </button>
          </div>
          
          {/* Status Line */}
          <div className="text-emerald-400 font-medium">
            ✓ Your email is verified successfully.
          </div>
        </section>

        {/* Tasks Section */}
        <section className="glass-effect rounded-2xl p-6 backdrop-blur border border-white/10 mb-6">
          <h2 className="text-xl font-semibold text-white mb-6">Complete Your Tasks</h2>
          
          {/* Task List */}
          <div className="space-y-4 mb-6">
            <div className="flex items-center justify-between py-3">
              <span className="text-white font-medium">Join our Telegram</span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                Completed
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-white font-medium">Join our Telegram Channel</span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                Completed
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-white font-medium">Follow on Twitter</span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                Completed
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-white font-medium">Subscribe our YouTube Channel</span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium">
                Completed
              </span>
            </div>
          </div>
          
          {/* Claim Button */}
          <button className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold text-lg hover:opacity-90 transition-opacity">
            Claim Now
          </button>
        </section>

        {/* Bottom Row - Two Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* My Wallet Card */}
          <div className="glass-effect rounded-2xl p-6 backdrop-blur border border-white/10">
            <h3 className="text-xl font-semibold text-white mb-4">My Wallet</h3>
            <div className="text-white/70 mb-4">0x1234...abcd</div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center">
                <span className="text-sm">😄</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
                <span className="text-sm">🚀</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                <span className="text-sm">💎</span>
              </div>
            </div>
            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold hover:opacity-90 transition-opacity">
              Deposit Tokens
            </button>
          </div>
          
          {/* Total Users Card */}
          <div className="glass-effect rounded-2xl p-6 backdrop-blur border border-white/10">
            <div className="text-white/70 mb-2">Meme Airdrop</div>
            <div className="text-4xl font-bold text-white mb-6">1,985</div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white/70">Ticker:</span>
                <span className="text-white font-medium">MEMES</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Chain:</span>
                <span className="text-white font-medium">BNB Smart Chain (BEP20)</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Section Title */}
        <div className="text-xl font-semibold text-white mb-6">
          My Wallet • Token Details
        </div>
      </div>
    </main>
  );
}
