import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { SiTelegram, SiX, SiYoutube, SiDiscord } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import communityBg from '@/assets/community-bg.png';

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoadingOtp, setIsLoadingOtp] = useState(false);
  const [isLoadingVerification, setIsLoadingVerification] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [canResend, setCanResend] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [isClaimingAirdrop, setIsClaimingAirdrop] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [totalHolders, setTotalHolders] = useState(47832);
  const [holdersIncreased, setHoldersIncreased] = useState(false);
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [airdropClaimed, setAirdropClaimed] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: SiTelegram, completed: false, url: "https://t.me/memestake_group" },
    { id: 2, name: "Join Telegram Channel", icon: SiTelegram, completed: false, url: "https://t.me/memestake_official" },
    { id: 3, name: "Follow on Twitter/X", icon: SiX, completed: false, url: "https://twitter.com/memestake_official" },
    { id: 4, name: "Subscribe YouTube", icon: SiYoutube, completed: false, url: "https://youtube.com/@memestake_official" }
  ]);

  // Check eligibility for airdrop claim
  const allTasksCompleted = tasks.every(task => task.completed);
  const isEligible = emailVerified && allTasksCompleted;

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        let { days, hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; days--; }
        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Airdrop total counter
  useEffect(() => {
    const counter = setInterval(() => {
      setAirdropTotal(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 5000);

    return () => clearInterval(counter);
  }, []);

  // Total holders counter with animation effect
  useEffect(() => {
    const counter = setInterval(() => {
      setTotalHolders(prev => {
        const increase = Math.floor(Math.random() * 5) + 1;
        setHoldersIncreased(true);
        setTimeout(() => setHoldersIncreased(false), 1000);
        return prev + increase;
      });
    }, 6000);

    return () => clearInterval(counter);
  }, []);

  const handleGetOtp = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setOtpError("Please enter a valid email address");
      return;
    }

    setIsLoadingOtp(true);
    setOtpError("");
    
    try {
      const response = await apiRequest("POST", "/api/auth/send-otp", { email });
      
      if (response.ok) {
        setOtpSent(true);
        setOtpError("");
        startResendTimer();
      } else {
        const error = await response.json();
        setOtpError(error.error || "Failed to send OTP");
      }
    } catch (error) {
      setOtpError("Failed to send OTP. Please try again.");
    } finally {
      setIsLoadingOtp(false);
    }
  };

  const startResendTimer = () => {
    setCanResend(false);
    setResendTimer(30);
    
    const timer = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResendOtp = async () => {
    await handleGetOtp();
  };

  const handleSubmitOtp = async () => {
    if (!otp || otp.length !== 6) {
      setVerificationError("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoadingVerification(true);
    setVerificationError("");

    try {
      const response = await apiRequest("POST", "/api/auth/verify-otp", { email, otp });

      if (response.ok) {
        setEmailVerified(true);
        setVerificationError("");
      } else {
        const error = await response.json();
        setVerificationError(error.error || "Failed to verify OTP");
      }
    } catch (error) {
      setVerificationError("Failed to verify OTP. Please try again.");
    } finally {
      setIsLoadingVerification(false);
    }
  };

  const handleTaskComplete = (taskId: number) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, completed: true } : task
    ));
  };

  const handleCopyContract = () => {
    navigator.clipboard.writeText("0xAbCdEf1234567890AbCdEf1234567890AbCdEf12");
    alert("Contract address copied!");
  };

  const handleClaimAirdrop = async () => {
    if (!isEligible) return;
    
    setIsClaimingAirdrop(true);
    
    try {
      // Simulate smart contract call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Here would be actual smart contract interaction
      // Example: const result = await contractInstance.claimAirdrop();
      
      setAirdropClaimed(true);
    } catch (error) {
      alert("Failed to claim airdrop. Please try again.");
    } finally {
      setIsClaimingAirdrop(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1020] to-[#1B0F3F] text-white font-sans">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* 2. AIRDROP END TIMER */}
        <section className="glass-effect rounded-2xl p-6 text-center border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-purple-400/5">
          <h2 className="text-xl font-semibold mb-4 text-cyan-400">🎁 Airdrop End</h2>
          <div className="w-full bg-gray-800/50 rounded-full h-3 mb-4 border border-cyan-400/30">
            <div className="bg-gradient-to-r from-cyan-400 to-purple-400 h-3 rounded-full w-3/4"></div>
          </div>
          <div className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {countdown.days} Days : {countdown.hours} Hrs : {countdown.minutes} Mins : {countdown.seconds} Sec
          </div>
        </section>

        {/* 3. NEWS BAR */}
        <section className="glass-effect rounded-2xl p-4 border border-orange-400/20 bg-gradient-to-r from-orange-400/5 to-red-400/5">
          <div className="overflow-hidden whitespace-nowrap">
            <div className="animate-marquee inline-block text-orange-300">
              🚀 MemeStake airdrop is live! Complete tasks to claim your tokens, invite friends for extra rewards, and join our Telegram for updates.
            </div>
          </div>
        </section>

        {/* 4. AIRDROP - Large 2-column card */}
        <section className="glass-effect rounded-2xl p-8 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-cyan-400/5">
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* LEFT COLUMN */}
            <div className="space-y-8">
              
              {/* 1. Email Verification */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-cyan-400">1. Email Verification</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setOtpError("");
                      }}
                      className="flex-1 rounded-xl border border-cyan-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter your email"
                      disabled={otpSent}
                    />
                    <button
                      onClick={handleGetOtp}
                      disabled={isLoadingOtp || otpSent}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                        otpSent
                          ? "bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 text-emerald-400"
                          : isLoadingOtp
                          ? "bg-gray-600/20 border border-gray-400/30 text-gray-400 cursor-not-allowed"
                          : "bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-400/30"
                      }`}
                      data-testid="button-send-otp"
                    >
                      {isLoadingOtp ? "⏳ Sending..." : otpSent ? "✅ Sent" : "📧 Send OTP"}
                    </button>
                  </div>
                  {otpError && (
                    <p className="text-red-400 text-sm flex items-center gap-2">
                      ❌ {otpError}
                    </p>
                  )}
                  
                  {otpSent && !emailVerified && (
                    <div className="space-y-2">
                      <p className="text-gray-400 text-xs">
                        📧 OTP sent to your email. Check your spam folder if you don't see it.
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 text-xs">Didn't receive the code?</span>
                        {canResend ? (
                          <button
                            onClick={handleResendOtp}
                            className="text-cyan-400 text-xs hover:text-cyan-300 underline transition-colors"
                            data-testid="button-resend-otp"
                          >
                            Resend OTP
                          </button>
                        ) : (
                          <span className="text-gray-500 text-xs">
                            Resend in {resendTimer}s
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {otpSent && !emailVerified && (
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => {
                          setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                          setVerificationError("");
                        }}
                        className="flex-1 rounded-xl border border-cyan-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                        placeholder="Enter 6-digit OTP"
                        maxLength={6}
                      />
                      <button
                        onClick={handleSubmitOtp}
                        disabled={isLoadingVerification}
                        className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                          isLoadingVerification
                            ? "bg-gray-600/20 border border-gray-400/30 text-gray-400 cursor-not-allowed"
                            : "bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 border border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/30"
                        }`}
                        data-testid="button-verify-otp"
                      >
                        {isLoadingVerification ? "⏳ Verifying..." : "🔍 Verify"}
                      </button>
                    </div>
                  )}
                  
                  {verificationError && !emailVerified && (
                    <p className="text-red-400 text-sm flex items-center gap-2">
                      ❌ {verificationError}
                    </p>
                  )}
                  
                  {emailVerified && (
                    <p className="text-emerald-400 flex items-center gap-2">
                      ✅ Your email is verified successfully.
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Social Media Tasks */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-purple-400">2. Social Media Tasks</h3>
                
                {/* Important Note */}
                <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-yellow-400/10 to-orange-400/10 border border-yellow-400/30">
                  <p className="text-yellow-400 text-sm font-medium text-center flex items-center justify-center gap-2">
                    {!emailVerified 
                      ? "🔒 Verify your email first to unlock tasks"
                      : "⚠️ Complete all tasks to get airdrop tokens"
                    }
                  </p>
                </div>
                
                {/* Single Line Layout - 4 Lines */}
                <div className="space-y-2">
                  {tasks.map((task) => {
                    const IconComponent = task.icon;
                    const canComplete = emailVerified && !task.completed;
                    
                    return (
                      <div key={task.id} className="relative group">
                        <div 
                          className={`glass-effect rounded-lg p-2 border transition-all duration-300 ${
                            task.completed 
                              ? 'border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 to-green-400/10' 
                              : emailVerified
                              ? 'border-purple-400/30 bg-gradient-to-r from-purple-400/5 to-pink-400/5 hover:border-purple-400/50 hover:scale-[1.01] cursor-pointer'
                              : 'border-gray-400/20 bg-gradient-to-r from-gray-400/3 to-slate-400/3 opacity-60'
                          }`}
                          onClick={() => canComplete && handleTaskComplete(task.id)}
                        >
                          
                          <div className="flex items-center gap-3">
                            {/* Icon */}
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              task.completed 
                                ? 'bg-emerald-400/20 border border-emerald-400/30' 
                                : emailVerified
                                ? 'bg-purple-400/15 border border-purple-400/30'
                                : 'bg-gray-400/10 border border-gray-400/20'
                            }`}>
                              <IconComponent className={`w-4 h-4 ${
                                task.completed ? 'text-emerald-400' : emailVerified ? 'text-purple-400' : 'text-gray-400'
                              }`} />
                            </div>
                            
                            {/* Task Name */}
                            <div className="flex-1">
                              <div className={`text-sm font-medium ${
                                task.completed ? 'text-white' : emailVerified ? 'text-white' : 'text-gray-500'
                              }`}>
                                {task.name}
                              </div>
                            </div>
                            
                            {/* Task Link */}
                            {emailVerified && !task.completed && (
                              <a
                                href={task.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-400 hover:text-blue-300 underline transition-colors"
                                data-testid={`link-task-${task.id}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // Mark task as complete when visiting the link
                                  setTimeout(() => {
                                    handleTaskComplete(task.id);
                                  }, 1000);
                                }}
                              >
                                Click on link and fulfill task
                              </a>
                            )}
                            
                            {/* Action Button or Status */}
                            {!emailVerified ? (
                              <div className="px-2 py-1 rounded-full text-xs font-medium bg-gray-400/20 text-gray-500">
                                Locked
                              </div>
                            ) : task.completed ? (
                              <div className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-400/20 text-emerald-400">
                                Done
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTaskComplete(task.id);
                                }}
                                className="px-3 py-1 rounded-full text-xs font-medium bg-purple-400/20 text-purple-400 hover:bg-purple-400/30 transition-colors"
                                data-testid={`button-complete-task-${task.id}`}
                              >
                                Complete
                              </button>
                            )}
                            
                            {/* Checkmark */}
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                              task.completed 
                                ? 'bg-emerald-400 text-black' 
                                : emailVerified
                                ? 'bg-purple-400/30 text-purple-400'
                                : 'bg-gray-400/20 text-gray-500'
                            }`}>
                              {task.completed ? '✓' : '○'}
                            </div>
                          </div>
                          
                          {/* Hover Effect */}
                          <div className={`absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
                            task.completed 
                              ? 'bg-gradient-to-r from-emerald-400/5 to-green-400/5' 
                              : emailVerified
                              ? 'bg-gradient-to-r from-purple-400/5 to-pink-400/5'
                              : ''
                          }`}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Progress Summary */}
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-400">Progress:</span>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    allTasksCompleted 
                      ? 'bg-emerald-400/20 text-emerald-400' 
                      : 'bg-orange-400/20 text-orange-400'
                  }`}>
                    {tasks.filter(t => t.completed).length}/{tasks.length} {allTasksCompleted ? 'Complete!' : 'Tasks'}
                  </div>
                </div>
              </div>

              {/* 3. Your Airdrop Status */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-emerald-400">3. Your Airdrop Status</h3>
                
                {!airdropClaimed ? (
                  <div className="space-y-4">
                    {/* Eligibility Status */}
                    <div className={`w-full py-4 rounded-xl text-center border ${
                      isEligible 
                        ? 'bg-gradient-to-r from-emerald-400/20 to-green-400/20 border-emerald-400/30' 
                        : 'bg-gradient-to-r from-orange-400/20 to-yellow-400/20 border-orange-400/30'
                    }`}>
                      <div className={`text-sm font-medium ${isEligible ? 'text-emerald-400' : 'text-orange-400'}`}>
                        {isEligible 
                          ? '🎉 Congratulations, you are eligible for airdrop! Claim now'
                          : 'Complete your social media tasks to claim your airdrop tokens'
                        }
                      </div>
                    </div>
                    
                    {/* Claim Button */}
                    {isEligible && (
                      <button
                        onClick={handleClaimAirdrop}
                        disabled={isClaimingAirdrop}
                        className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-200 ${
                          isClaimingAirdrop
                            ? 'bg-gray-600/20 border border-gray-400/30 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl hover:scale-[1.02]'
                        }`}
                        data-testid="button-claim-airdrop"
                      >
                        {isClaimingAirdrop ? '⏳ Claiming Airdrop...' : '🎁 Claim Your Airdrop'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Success Message */}
                    <div className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 text-center">
                      <div className="text-emerald-400 text-lg font-bold">✅ Airdrop Claimed Successfully!</div>
                    </div>
                    
                    {/* Token Amount */}
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <p className="text-emerald-400 font-medium text-center">
                        🎉 Congratulations! Your Airdrop Tokens: 500 MEMES
                      </p>
                    </div>
                    
                    {/* Wallet Guide */}
                    <div className="p-4 rounded-xl bg-blue-400/10 border border-blue-400/20">
                      <div className="space-y-3">
                        <p className="text-blue-400 text-sm font-medium">
                          💡 Don't see tokens in your wallet?
                        </p>
                        <p className="text-gray-300 text-xs">
                          You need to manually add the token to your wallet using our contract address:
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value="0xAbCdEf1234567890AbCdEf1234567890AbCdEf12"
                            readOnly
                            className="flex-1 px-3 py-2 rounded-lg bg-black/30 border border-blue-400/30 text-blue-400 text-xs font-mono"
                          />
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText("0xAbCdEf1234567890AbCdEf1234567890AbCdEf12");
                              alert("Contract address copied!");
                            }}
                            className="px-3 py-2 bg-blue-400/20 hover:bg-blue-400/30 border border-blue-400/30 rounded-lg text-blue-400 text-xs font-medium transition-colors"
                            data-testid="button-copy-contract"
                          >
                            Copy
                          </button>
                        </div>
                        <p className="text-gray-400 text-xs">
                          Search for "Add Custom Token" in your wallet and paste this address.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Referral */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-purple-400">4. Referral</h3>
                <div className="space-y-4">
                  <div className="glass-effect rounded-xl p-4 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Your Referrals:</span>
                      <span className="text-purple-400 font-semibold text-lg">23</span>
                    </div>
                  </div>
                  
                  <div className="glass-effect rounded-xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Your Referral Tokens:</span>
                      <span className="text-cyan-400 font-semibold text-lg">1,150</span>
                    </div>
                    <p className="text-gray-500 text-xs mt-2">
                      Referral tokens will be claimed slot by slot after coin launching
                    </p>
                  </div>
                  
                  <div className="glass-effect rounded-xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                    <div className="mb-2">
                      <span className="text-gray-400">Your Referral Link:</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value="https://memestake.com/ref/user123"
                        readOnly
                        className="flex-1 px-3 py-2 rounded-lg bg-black/30 border border-emerald-400/30 text-emerald-400 text-sm font-mono"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("https://memestake.com/ref/user123");
                          setReferralCopied(true);
                          setTimeout(() => setReferralCopied(false), 2000);
                        }}
                        className="px-4 py-2 bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/30 rounded-lg text-emerald-400 text-sm font-medium transition-colors"
                      >
                        {referralCopied ? 'Done' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-6">
              

            </div>
          </div>
        </section>



        {/* 7. COMMUNITY */}
        <section className="relative glass-effect rounded-2xl p-12 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5 overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute inset-0">
            {/* Moving Circles */}
            <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-bounce"></div>
            <div className="absolute top-20 right-20 w-16 h-16 bg-white/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-20 left-20 w-12 h-12 bg-white/15 rounded-full animate-spin"></div>
            <div className={`absolute bottom-10 right-10 w-24 h-24 bg-white/25 rounded-full animate-ping ${holdersIncreased ? 'animate-bounce scale-110' : ''}`} style={{ transition: 'all 0.3s ease' }}></div>
            
            {/* Floating Emojis */}
            <div className="absolute top-16 left-1/4 text-2xl animate-bounce" style={{ animationDelay: '0.5s' }}>🚀</div>
            <div className="absolute top-32 right-1/4 text-2xl animate-bounce" style={{ animationDelay: '1s' }}>💎</div>
            <div className="absolute bottom-32 left-1/3 text-2xl animate-bounce" style={{ animationDelay: '1.5s' }}>🎯</div>
            <div className="absolute bottom-16 right-1/3 text-2xl animate-bounce" style={{ animationDelay: '2s' }}>🔥</div>
          </div>
          
          {/* Content Overlay */}
          <div className="relative z-10">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
                MemeStake Community
              </h2>
              <p className="text-gray-300 text-lg">Join our growing family of meme lovers!</p>
            </div>
            
            {/* Circular Counter Display */}
            <div className="relative flex justify-center items-center mb-8">
              {/* Rotating Ring */}
              <div className="absolute w-64 h-64 border-4 border-dashed border-purple-400/30 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
              <div className="absolute w-48 h-48 border-2 border-cyan-400/20 rounded-full animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}></div>
              
              {/* Circulating Buttons */}
              <div className="absolute w-64 h-64">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full flex items-center justify-center text-white text-sm font-bold animate-spin" style={{ animationDuration: '8s' }}>+</div>
                <div className="absolute top-1/2 -right-4 transform -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white text-sm font-bold animate-spin" style={{ animationDuration: '8s', animationDelay: '2s' }}>💫</div>
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full flex items-center justify-center text-white text-sm font-bold animate-spin" style={{ animationDuration: '8s', animationDelay: '4s' }}>⚡</div>
                <div className="absolute top-1/2 -left-4 transform -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center text-white text-sm font-bold animate-spin" style={{ animationDuration: '8s', animationDelay: '6s' }}>🎉</div>
              </div>
              
              {/* Central Counter */}
              <div className={`relative bg-white/90 rounded-full w-40 h-40 flex items-center justify-center border-4 border-white/50 backdrop-blur-sm transition-all duration-300 ${holdersIncreased ? 'scale-105 shadow-lg shadow-white/30' : ''}`}>
                <div className="text-center">
                  <div className={`text-4xl font-bold text-gray-800 animate-pulse transition-all duration-300 ${holdersIncreased ? 'scale-110 text-purple-600' : ''}`}>
                    {totalHolders.toLocaleString()}
                  </div>
                  <div className="text-gray-600 text-sm font-medium mt-1">Total Live Holders</div>
                </div>
              </div>
            </div>
            
            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-6 text-center">
              <div className="glass-effect rounded-2xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5 hover:scale-105 transition-all duration-300">
                <div className={`text-2xl font-bold text-cyan-400 animate-pulse transition-all duration-300 ${holdersIncreased ? 'scale-110 text-cyan-300' : ''}`}>{Math.floor(totalHolders / 1000)}K+</div>
                <div className="text-gray-300 text-sm">Total Live Holders</div>
              </div>
              <div className="glass-effect rounded-2xl p-4 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5 hover:scale-105 transition-all duration-300">
                <div className="text-2xl font-bold text-purple-400 animate-pulse">{airdropTotal.toLocaleString()}</div>
                <div className="text-gray-300 text-sm">Total Airdrop Distribution</div>
              </div>
              <div className="glass-effect rounded-2xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5 hover:scale-105 transition-all duration-300">
                <div className="text-2xl font-bold text-emerald-400 animate-pulse">24/7</div>
                <div className="text-gray-300 text-sm">Support</div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mt-8">
              <a
                href="https://t.me/memestake_official"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl text-white font-semibold hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-purple-400/30 inline-block"
                data-testid="link-join-community"
              >
                Join Community
              </a>
              <button
                onClick={() => {
                  const shareMessage = `🚀 Join MemeStake - the ultimate meme token airdrop platform! 

Complete simple social media tasks, earn exclusive tokens, and connect with fellow meme lovers.

Join our Telegram community: https://t.me/memestake_official

Don't miss out on this amazing opportunity! 🎯💎`;
                  
                  navigator.clipboard.writeText(shareMessage);
                  setShareCopied(true);
                  setTimeout(() => setShareCopied(false), 2000);
                  
                  // Open Telegram
                  window.open('https://t.me/share/url?url=https://memestake.com&text=Join%20MemeStake%20-%20Ultimate%20meme%20token%20airdrop%20platform!', '_blank');
                }}
                className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-2xl text-white font-semibold hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-cyan-400/30"
                data-testid="button-share-earn"
              >
                {shareCopied ? 'Message Copied!' : 'Share & Earn'}
              </button>
            </div>
          </div>

        </section>

        {/* Additional Details Section - All Information Visible */}
        <section className="glass-effect rounded-2xl p-8 mt-6 border border-gray-400/20 bg-gradient-to-br from-gray-400/5 to-slate-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-gradient bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Complete Platform Details</h2>
          
          {/* Tokenomics */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-cyan-400">Tokenomics</h3>
            <div className="glass-effect rounded-xl p-6 border border-gradient-to-r from-cyan-400/20 to-purple-400/20 bg-gradient-to-br from-cyan-400/5 via-purple-400/5 to-emerald-400/5">
              <div className="space-y-6">
                {/* Token Header */}
                <div className="text-center border-b border-gray-700/50 pb-4">
                  <h4 className="text-2xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text mb-2">
                    MEMES Token
                  </h4>
                  <p className="text-gray-400 text-sm">
                    The ultimate memes token for airdrops, staking, and community rewards
                  </p>
                </div>

                {/* Total Supply */}
                <div className="text-center">
                  <div className="text-4xl font-bold text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text mb-2">
                    1,000,000,000
                  </div>
                  <div className="text-lg text-gray-300 font-medium">Total Supply</div>
                  <div className="text-sm text-gray-500 mt-1">Fixed supply - no inflation</div>
                </div>

                {/* Token Distribution */}
                <div className="space-y-4">
                  <h5 className="text-lg font-semibold text-purple-400 text-center mb-4">Token Distribution</h5>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Public Sale */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-400/10 border border-emerald-400/20">
                      <div>
                        <div className="text-emerald-400 font-semibold">Public Sale & Airdrops</div>
                        <div className="text-xs text-gray-400">Community distribution</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-emerald-400">50%</div>
                        <div className="text-xs text-gray-400">500M tokens</div>
                      </div>
                    </div>

                    {/* Staking Rewards */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-purple-400/10 border border-purple-400/20">
                      <div>
                        <div className="text-purple-400 font-semibold">Staking Rewards</div>
                        <div className="text-xs text-gray-400">Long-term incentives</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-400">30%</div>
                        <div className="text-xs text-gray-400">300M tokens</div>
                      </div>
                    </div>

                    {/* Team & Development */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-orange-400/10 border border-orange-400/20">
                      <div>
                        <div className="text-orange-400 font-semibold">Team & Development</div>
                        <div className="text-xs text-gray-400">24-month vesting</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-orange-400">20%</div>
                        <div className="text-xs text-gray-400">200M tokens</div>
                      </div>
                    </div>

                    {/* Marketing & Partnerships */}
                    <div className="flex items-center justify-between p-3 rounded-lg bg-cyan-400/10 border border-cyan-400/20">
                      <div>
                        <div className="text-cyan-400 font-semibold">Marketing & Partnerships</div>
                        <div className="text-xs text-gray-400">Growth & expansion</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-cyan-400">10%</div>
                        <div className="text-xs text-gray-400">100M tokens</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Token Utility */}
                <div className="space-y-3 pt-4 border-t border-gray-700/50">
                  <h5 className="text-lg font-semibold text-cyan-400 text-center">Token Utility</h5>
                  <div className="grid md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-emerald-400">•</span>
                      <span className="text-gray-300">Airdrop rewards for task completion</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-purple-400">•</span>
                      <span className="text-gray-300">Staking for additional rewards</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-cyan-400">•</span>
                      <span className="text-gray-300">Referral bonus multipliers</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-orange-400">•</span>
                      <span className="text-gray-300">Governance voting rights</span>
                    </div>
                  </div>
                </div>

                {/* Contract Info */}
                <div className="text-center pt-4 border-t border-gray-700/50">
                  <div className="text-xs text-gray-500 mb-2">Contract Address</div>
                  <div className="font-mono text-xs text-gray-400 bg-black/20 px-3 py-1 rounded-lg">
                    0xAbCdEf1234567890AbCdEf1234567890AbCdEf12
                  </div>
                </div>

                {/* Whitepaper Download */}
                <div className="text-center pt-4 border-t border-gray-700/50">
                  <h5 className="text-lg font-semibold text-purple-400 mb-4">📄 Documentation</h5>
                  <button
                    onClick={() => {
                      // Create a simple whitepaper content
                      const whitepaperContent = `
MemeStake Whitepaper
===================

Executive Summary
-----------------
MemeStake is a revolutionary cryptocurrency platform that combines meme coin staking with gamified user engagement. Our mission is to create the ultimate ecosystem for meme lovers to earn, stake, and participate in community-driven rewards.

Token Economics
--------------
Token: MEMES
Total Supply: 1,000,000,000 MEMES
Contract: 0xAbCdEf1234567890AbCdEf1234567890AbCdEf12

Distribution:
• 50% - Public Sale & Airdrops (500M tokens)
• 30% - Staking Rewards (300M tokens)  
• 20% - Team & Development (200M tokens)
• 10% - Marketing & Partnerships (100M tokens)

Platform Features
-----------------
• Task-based airdrop system
• Social media integration
• Referral rewards program
• Multi-pool staking system
• Community governance
• NFT marketplace (Q3 2025)
• Play-to-earn games (Q3 2025)

Roadmap
-------
Q1 2025: Platform Launch ✅
Q2 2025: Enhanced Features 🔄
Q3 2025: Ecosystem Expansion 🚀
Q4 2025: Future Innovation 🌟

Contact
-------
Telegram: https://t.me/memestake_official
Website: https://memestake.com

© 2025 MemeStake. All rights reserved.
                      `;
                      
                      // Create blob and download
                      const blob = new Blob([whitepaperContent], { type: 'text/plain' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'MemeStake-Whitepaper-v1.0.txt';
                      document.body.appendChild(a);
                      a.click();
                      window.URL.revokeObjectURL(url);
                      document.body.removeChild(a);
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all duration-300 hover:scale-105 flex items-center space-x-2 mx-auto"
                    data-testid="button-download-whitepaper"
                  >
                    <span>📄</span>
                    <span>Download Whitepaper</span>
                    <span>⬇️</span>
                  </button>
                  <p className="text-xs text-gray-500 mt-2">
                    Complete technical documentation and tokenomics
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Staking Information */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-purple-400">Staking Features</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="glass-effect rounded-xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <div className="text-2xl mb-2">💰</div>
                <h4 className="font-semibold mb-2 text-cyan-400">High APY</h4>
                <p className="text-gray-400 text-sm">Up to 250% APY for long-term staking</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <div className="text-2xl mb-2">🔒</div>
                <h4 className="font-semibold mb-2 text-emerald-400">Flexible Periods</h4>
                <p className="text-gray-400 text-sm">1 month to 1 year staking options</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <div className="text-2xl mb-2">⚡</div>
                <h4 className="font-semibold mb-2 text-purple-400">Instant Rewards</h4>
                <p className="text-gray-400 text-sm">Daily reward distribution</p>
              </div>
            </div>
          </div>

          {/* Platform Features */}
          <div className="mb-8">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold mb-2 bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent animate-pulse">🗺️ Roadmap</h3>
              <p className="text-gray-400">Our journey to revolutionize the memes ecosystem</p>
            </div>
            
            <div className="relative">
              {/* Animated Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/5 via-cyan-400/5 to-purple-400/5 rounded-3xl blur-sm"></div>
              
              <div className="relative glass-effect rounded-3xl p-8 border border-gradient-to-r from-emerald-400/30 to-purple-400/30 bg-gradient-to-br from-emerald-400/10 via-cyan-400/10 to-purple-400/10 backdrop-blur-xl">
                <div className="space-y-8 relative">
                  
                  {/* Timeline Line */}
                  <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-500 via-cyan-500 via-purple-500 to-orange-500 opacity-30"></div>
                  
                  {/* Q1 2025 - COMPLETED */}
                  <div className="relative group">
                    <div className="absolute left-0 w-3 h-3 bg-emerald-500 rounded-full top-8 animate-pulse shadow-lg shadow-emerald-500/50"></div>
                    <div className="ml-12 p-6 rounded-2xl bg-gradient-to-r from-emerald-500/20 to-green-500/20 border border-emerald-500/30 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/20">
                      <div className="flex items-start space-x-6">
                        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:rotate-12 transition-all duration-300">
                          <span className="text-white text-2xl">🎉</span>
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center space-x-4 mb-3">
                            <h4 className="text-2xl font-bold text-emerald-400">Q1 2025 - Platform Launch</h4>
                            <span className="bg-emerald-500/30 text-emerald-300 px-3 py-1 rounded-full text-sm font-bold animate-bounce">✅ COMPLETED</span>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>🎁 Airdrop system launch</span>
                              </div>
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>📱 Social media task integration</span>
                              </div>
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>📧 Email verification system</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>👥 Referral program activation</span>
                              </div>
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>📊 Community dashboard</span>
                              </div>
                              <div className="flex items-center space-x-2 text-emerald-200 hover:text-emerald-100 transition-colors">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                <span>🔗 Token smart contract deploy</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Q2 2025 - IN PROGRESS */}
                  <div className="relative group">
                    <div className="absolute left-0 w-3 h-3 bg-cyan-500 rounded-full top-8 animate-ping shadow-lg shadow-cyan-500/50"></div>
                    <div className="ml-12 p-6 rounded-2xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/20">
                      <div className="flex items-start space-x-6">
                        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:rotate-12 transition-all duration-300 animate-pulse">
                          <span className="text-white text-2xl">⚡</span>
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center space-x-4 mb-3">
                            <h4 className="text-2xl font-bold text-cyan-400">Q2 2025 - Enhanced Features</h4>
                            <span className="bg-cyan-500/30 text-cyan-300 px-3 py-1 rounded-full text-sm font-bold animate-pulse">🔄 IN PROGRESS</span>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>🎯 Advanced staking pools</span>
                              </div>
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>🏆 Multi-tier reward system</span>
                              </div>
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>📱 Mobile app development</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>🤝 Partnership integrations</span>
                              </div>
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>🔒 Enhanced security features</span>
                              </div>
                              <div className="flex items-center space-x-2 text-cyan-200 hover:text-cyan-100 transition-colors">
                                <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                                <span>🛠️ API for developers</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Q3 2025 - UPCOMING */}
                  <div className="relative group">
                    <div className="absolute left-0 w-3 h-3 bg-purple-500 rounded-full top-8 animate-bounce shadow-lg shadow-purple-500/50"></div>
                    <div className="ml-12 p-6 rounded-2xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/20">
                      <div className="flex items-start space-x-6">
                        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:rotate-12 transition-all duration-300">
                          <span className="text-white text-2xl">🚀</span>
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center space-x-4 mb-3">
                            <h4 className="text-2xl font-bold text-purple-400">Q3 2025 - Ecosystem Expansion</h4>
                            <span className="bg-purple-500/30 text-purple-300 px-3 py-1 rounded-full text-sm font-bold">🔮 UPCOMING</span>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🎨 NFT marketplace launch</span>
                              </div>
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🎮 Play-to-earn games</span>
                              </div>
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🌐 Cross-chain integration</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🗳️ DAO governance system</span>
                              </div>
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🚜 DeFi yield farming</span>
                              </div>
                              <div className="flex items-center space-x-2 text-purple-200 hover:text-purple-100 transition-colors">
                                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                                <span>🏆 Community tournaments</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Q4 2025 - FUTURE */}
                  <div className="relative group">
                    <div className="absolute left-0 w-3 h-3 bg-orange-500 rounded-full top-8 shadow-lg shadow-orange-500/50"></div>
                    <div className="ml-12 p-6 rounded-2xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/20">
                      <div className="flex items-start space-x-6">
                        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:rotate-12 transition-all duration-300">
                          <span className="text-white text-2xl">🌟</span>
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center space-x-4 mb-3">
                            <h4 className="text-2xl font-bold text-orange-400">Q4 2025 - Future Innovation</h4>
                            <span className="bg-orange-500/30 text-orange-300 px-3 py-1 rounded-full text-sm font-bold">🎯 PLANNED</span>
                          </div>
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>🤖 AI-powered recommendations</span>
                              </div>
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>🌌 Metaverse integration</span>
                              </div>
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>📈 Advanced analytics</span>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>🌍 Global expansion</span>
                              </div>
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>🏢 Enterprise partnerships</span>
                              </div>
                              <div className="flex items-center space-x-2 text-orange-200 hover:text-orange-100 transition-colors">
                                <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                                <span>🚀 Next-gen features</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Progress Indicator */}
                  <div className="mt-8 pt-8 border-t border-gradient-to-r from-emerald-400/30 to-purple-400/30">
                    <div className="text-center mb-6">
                      <h5 className="text-xl font-bold text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text mb-2">Overall Progress</h5>
                      <div className="text-3xl font-bold text-emerald-400 mb-2">40%</div>
                      <p className="text-gray-400 text-sm">Revolutionizing the memes ecosystem, one milestone at a time</p>
                    </div>
                    <div className="relative">
                      <div className="w-full bg-gray-800/50 rounded-full h-4 shadow-inner">
                        <div className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500 h-4 rounded-full w-[40%] animate-pulse shadow-lg relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                        </div>
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-gray-500">
                        <span>Launch</span>
                        <span>Growth</span>
                        <span>Expansion</span>
                        <span>Innovation</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>


          {/* FAQ Section */}
          <div className="mb-8">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                Frequently Asked Questions
              </h3>
              <p className="text-gray-300 text-lg">Everything you need to know about MemeStake</p>
            </div>
            
            <div className="max-w-4xl mx-auto space-y-6">
              {[
                {
                  question: "What is MemeStake?",
                  answer: "MemeStake is a decentralized platform that combines meme culture with DeFi staking mechanisms, offering sustainable rewards for community participation."
                },
                {
                  question: "How do I earn rewards?",
                  answer: "Stake your MEMES tokens, participate in social tasks, refer friends, and engage with our gaming ecosystem to earn various rewards."
                },
                {
                  question: "Is my investment safe?",
                  answer: "Yes, our smart contracts are audited, we use multi-sig wallets, and all transactions are transparent on the blockchain."
                },
                {
                  question: "When can I withdraw my tokens?",
                  answer: "You can withdraw anytime after your chosen staking period ends. Early withdrawal may incur a small penalty fee."
                },
                {
                  question: "What are the tokenomics?",
                  answer: "Total supply: 1B tokens. 50% Public Sale, 30% Staking Rewards, 20% Team & Development with 2-year vesting."
                },
                {
                  question: "How does staking work?",
                  answer: "Stake tokens into pools to earn rewards over time. Yields depend on pool allocation, duration, and program parameters announced at launch."
                }
              ].map((faq, index) => (
                <div key={index} className="glass-effect rounded-2xl overflow-hidden border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-cyan-400/5 hover:border-cyan-400/40 transition-all duration-300">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                    className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-white/5 transition-all duration-200 group"
                  >
                    <span className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
                      {faq.question}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-cyan-400 font-medium">
                        {expandedFaq === index ? 'Hide' : 'Show'}
                      </span>
                      <ChevronDown 
                        className={`w-5 h-5 text-cyan-400 transition-transform duration-300 ${
                          expandedFaq === index ? 'rotate-180' : ''
                        }`} 
                      />
                    </div>
                  </button>
                  {expandedFaq === index && (
                    <div className="px-8 pb-6 border-t border-white/10">
                      <div className="pt-4 text-gray-300 leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Help Section */}
            <div className="text-center mt-16">
              <div className="glass-effect rounded-3xl p-12 inline-block border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-purple-400/5">
                <div className="text-6xl mb-6">💬</div>
                <h4 className="text-2xl font-bold mb-4 text-white">Still need help?</h4>
                <p className="text-gray-300 mb-8 text-lg max-w-md">
                  Our community team is here to help you get started with MemeStake
                </p>
                <a
                  href="https://t.me/memestake_official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-8 py-4 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-xl font-semibold text-black hover:opacity-90 transition-all duration-200 text-lg shadow-lg hover:shadow-cyan-400/25"
                  data-testid="link-contact-support"
                >
                  Contact Support
                </a>
              </div>
            </div>
          </div>

        </section>

        {/* Final Footer */}
        <footer className="glass-effect rounded-2xl p-8 text-center border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5 mt-6">
          <div className="flex flex-wrap justify-center gap-6">
            <a href="#about" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium">About</a>
            <a href="#staking" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium">Staking</a>
            <a href="#whitepaper" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium">Whitepaper</a>
            <a href="#smart-contract" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium">Smart Contract</a>
          </div>
        </footer>

      </div>
    </div>
  );
}