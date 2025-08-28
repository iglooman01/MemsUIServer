import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { SiTelegram, SiX, SiYoutube } from "react-icons/si";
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
        if (days < 0) { days = 0; hours = 0; minutes = 0; seconds = 0; }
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
        setTimeout(() => setHoldersIncreased(false), 500);
        return prev + increase;
      });
    }, 8000);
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
      await apiRequest("/api/send-otp", "POST", { email });
      setOtpSent(true);
      setCanResend(false);
      setResendTimer(30);
      
      const timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      setOtpError("Failed to send OTP. Please try again.");
    } finally {
      setIsLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setVerificationError("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoadingVerification(true);
    setVerificationError("");
    
    try {
      await apiRequest("/api/verify-otp", "POST", { email, otp });
      setEmailVerified(true);
      setOtpSent(false);
    } catch (error) {
      setVerificationError("Invalid OTP. Please try again.");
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
    <div className="min-h-screen bg-gradient-to-br from-[#0F1419] via-[#1A1B23] to-[#0B0E11] text-white font-['Inter'] antialiased">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6 md:space-y-8">
        
        {/* Airdrop Countdown */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 text-center border border-cyan-500/30 bg-gradient-to-br from-slate-900/80 via-cyan-900/10 to-purple-900/20 backdrop-blur-xl shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-emerald-500/5"></div>
          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-2 mb-4 sm:mb-6">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 animate-pulse"></div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-200 tracking-wide text-center">Airdrop Countdown</h2>
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 animate-pulse"></div>
            </div>
            <div className="w-full bg-slate-800/60 rounded-xl sm:rounded-2xl h-3 sm:h-4 mb-6 sm:mb-8 border border-cyan-400/20 shadow-inner">
              <div className="bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 h-3 sm:h-4 rounded-xl sm:rounded-2xl w-3/4 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 md:gap-6 max-w-full sm:max-w-2xl mx-auto">
              <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-cyan-400/20">
                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-cyan-400 mb-1">{countdown.days}</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Days</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-purple-400/20">
                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-purple-400 mb-1">{countdown.hours}</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Hours</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-emerald-400/20">
                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-emerald-400 mb-1">{countdown.minutes}</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Minutes</div>
              </div>
              <div className="bg-slate-800/50 rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-orange-400/20">
                <div className="text-2xl sm:text-3xl md:text-4xl font-black text-orange-400 mb-1">{countdown.seconds}</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Seconds</div>
              </div>
            </div>
          </div>
        </section>

        {/* News Bar */}
        <div className="glass-effect rounded-2xl p-3 sm:p-4 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap text-xs sm:text-sm text-gray-300">
            🚀 MemeStake airdrop is LIVE! Complete social tasks to claim exclusive MEMES tokens • Invite friends for bonus rewards • Join our Telegram community for real-time updates
          </div>
        </div>

        {/* Main Airdrop Section */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="text-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-2 sm:mb-3">
              Claim Your MEMES Airdrop
            </h1>
            <p className="text-gray-400 text-sm sm:text-base">
              Complete the verification steps below to claim your exclusive MEMES tokens and join our growing community.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Left Column */}
            <div className="space-y-6 sm:space-y-8">
              {/* Email Verification */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">1</span>
                  Email Verification
                </h3>
                
                {!emailVerified ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="flex-1 px-4 py-3 bg-slate-800/50 border border-gray-600/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                        data-testid="input-email"
                      />
                      <button
                        onClick={handleGetOtp}
                        disabled={isLoadingOtp || (!canResend && otpSent)}
                        className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        data-testid="button-get-otp"
                      >
                        {isLoadingOtp ? "Sending..." : otpSent && !canResend ? `Resend in ${resendTimer}s` : "📧 Send OTP"}
                      </button>
                    </div>
                    
                    {otpSent && (
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                        <input
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          maxLength={6}
                          className="flex-1 px-4 py-3 bg-slate-800/50 border border-gray-600/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20"
                          data-testid="input-otp"
                        />
                        <button
                          onClick={handleVerifyOtp}
                          disabled={isLoadingVerification}
                          className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-green-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          data-testid="button-verify-otp"
                        >
                          {isLoadingVerification ? "Verifying..." : "Verify"}
                        </button>
                      </div>
                    )}
                    
                    <button
                      onClick={() => setEmailVerified(true)}
                      className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition-all duration-300 text-sm"
                      data-testid="button-skip-testing"
                    >
                      🚀 Skip for Testing
                    </button>
                    
                    {otpError && <p className="text-red-400 text-sm">{otpError}</p>}
                    {verificationError && <p className="text-red-400 text-sm">{verificationError}</p>}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <div className="inline-flex items-center px-4 py-2 bg-emerald-500/20 border border-emerald-400/30 rounded-lg">
                      <span className="text-emerald-400 text-sm font-medium">✅ Your email is verified successfully.</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Media Tasks */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">2</span>
                  Social Media Tasks
                </h3>
                
                {!emailVerified ? (
                  <div className="text-center py-8 text-gray-400">
                    <div className="text-4xl mb-4">🔒</div>
                    <p className="text-sm">Verify your email first to unlock tasks</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks.map((task) => {
                      const IconComponent = task.icon;
                      return (
                        <div key={task.id} className="relative group">
                          <div 
                            className={`glass-effect rounded-lg p-2 border transition-all duration-300 ${
                              task.completed 
                                ? 'border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 to-green-400/10'
                                : 'border-gray-600/30 bg-slate-800/30 hover:border-cyan-400/40'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3 flex-1">
                                <IconComponent className={`w-5 h-5 ${task.completed ? 'text-emerald-400' : 'text-gray-400'}`} />
                                <a 
                                  href={task.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={`text-sm font-medium hover:underline transition-colors ${
                                    task.completed ? 'text-emerald-400' : 'text-gray-300 hover:text-white'
                                  }`}
                                  data-testid={`link-task-${task.id}`}
                                >
                                  {task.name}
                                </a>
                              </div>
                              <button
                                onClick={() => handleTaskComplete(task.id)}
                                disabled={task.completed}
                                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                                  task.completed
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30'
                                    : 'bg-gray-600/30 text-gray-400 border border-gray-600/30 hover:bg-cyan-500/20 hover:text-cyan-400 hover:border-cyan-400/30'
                                }`}
                                data-testid={`button-complete-task-${task.id}`}
                              >
                                {task.completed ? '✓' : '○'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    
                    <div className="mt-4 text-center">
                      <div className="inline-flex items-center px-3 py-1 bg-slate-700/50 rounded-full border border-gray-600/30">
                        <span className="text-xs text-gray-400">Progress: </span>
                        <span className="text-xs font-medium text-cyan-400 ml-1">
                          {tasks.filter(t => t.completed).length}/4 Tasks
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Airdrop Status */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">3</span>
                  Your Airdrop Status
                </h3>
                
                {airdropClaimed ? (
                  <div className="text-center py-6">
                    <div className="mb-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">🎉</span>
                      </div>
                      <h4 className="text-xl font-bold text-emerald-400 mb-2">Congratulations!</h4>
                      <p className="text-gray-300 text-sm">Your Airdrop Tokens: <span className="font-bold text-emerald-400">500 MEMES</span></p>
                    </div>
                  </div>
                ) : isEligible ? (
                  <div className="text-center">
                    <button
                      onClick={handleClaimAirdrop}
                      disabled={isClaimingAirdrop}
                      className="group relative px-8 py-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white font-bold text-lg hover:from-emerald-600 hover:to-green-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/25 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      data-testid="button-claim-airdrop"
                    >
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <span className="relative z-10">
                        {isClaimingAirdrop ? "Claiming..." : "🎁 Claim Now"}
                      </span>
                    </button>
                    <p className="text-gray-400 text-xs mt-3">
                      Complete all tasks above to claim your airdrop
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <div className="text-4xl mb-4">🔒</div>
                    <p className="text-gray-400 text-sm">Complete your social media tasks to claim your airdrop tokens</p>
                  </div>
                )}
              </div>

              {/* Referral Section */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">4</span>
                  Referral
                </h3>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-cyan-400">23</div>
                    <div className="text-xs text-gray-400">Your Referrals</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-emerald-400">1,150</div>
                    <div className="text-xs text-gray-400">Your Referral Tokens</div>
                  </div>
                </div>
                
                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-400/30 rounded-lg">
                  <p className="text-yellow-400 text-xs font-medium text-center">
                    Referral tokens will be claimed slot by slot after coin launching
                  </p>
                </div>
                
                <div className="space-y-3">
                  <label className="text-sm text-gray-400">Your Referral Link:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value="https://memestake.com/ref/abc123"
                      readOnly
                      className="flex-1 px-3 py-2 bg-slate-800/50 border border-gray-600/30 rounded-lg text-gray-300 text-sm focus:outline-none"
                      data-testid="input-referral-link"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText("https://memestake.com/ref/abc123");
                        setReferralCopied(true);
                        setTimeout(() => setReferralCopied(false), 2000);
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 text-sm"
                      data-testid="button-copy-referral"
                    >
                      {referralCopied ? "✓" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6 sm:space-y-8">
              {/* My Wallet */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4">My Wallet</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-gray-600/30">
                    <div>
                      <div className="text-sm text-gray-400">Wallet Address</div>
                      <div className="text-white font-mono text-sm">0x1234...5678</div>
                    </div>
                    <div className="flex space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                        <span className="text-xs">🪙</span>
                      </div>
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                        <span className="text-xs">💎</span>
                      </div>
                    </div>
                  </div>
                  <button className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300">
                    Deposit Tokens
                  </button>
                </div>
              </div>

              {/* Token Details */}
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-4">Token Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Token Name:</span>
                    <span className="text-white font-medium text-sm">MemeStake</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Ticker:</span>
                    <span className="text-white font-medium text-sm">MEMES</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Chain:</span>
                    <span className="text-white font-medium text-sm">BNB Smart Chain</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Total Supply:</span>
                    <span className="text-white font-medium text-sm">1,000,000,000</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Contract:</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-white font-mono text-xs">0xAbC...Ef12</span>
                      <button
                        onClick={handleCopyContract}
                        className="px-2 py-1 bg-gray-600/30 text-gray-300 rounded text-xs hover:bg-gray-500/30 transition-colors"
                        data-testid="button-copy-contract"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-blue-500/10 border border-blue-400/30 rounded-lg">
                    <p className="text-blue-400 text-xs text-center">
                      Invite your friends and get extra tokens
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MemeStake Community Section */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-emerald-500/5"></div>
          <div className="relative z-10">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
                MemeStake Community
              </h2>
              <p className="text-gray-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
                Building the future of decentralized meme culture with innovation, transparency, and community-first principles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center border border-gray-500/20 bg-gradient-to-br from-cyan-500/5 to-blue-500/5">
                <div className={`text-2xl sm:text-3xl font-black text-cyan-400 mb-2 transition-all duration-500 ${holdersIncreased ? 'scale-110 text-cyan-300' : ''}`}>
                  {totalHolders.toLocaleString()}
                </div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Total Live Holders</div>
                <div className="text-xs text-slate-500 mt-1">Growing every second</div>
              </div>
              
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center border border-gray-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
                <div className="text-2xl sm:text-3xl font-black text-purple-400 mb-2">47K+</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Community Members</div>
                <div className="text-xs text-slate-500 mt-1">Active participants worldwide</div>
              </div>
              
              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center border border-gray-500/20 bg-gradient-to-br from-emerald-500/5 to-green-500/5">
                <div className="text-2xl sm:text-3xl font-black text-emerald-400 mb-2">
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">MEMES Distributed</div>
                <div className="text-xs text-slate-500 mt-1">Rewarded to our community</div>
              </div>

              <div className="glass-effect rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center border border-gray-500/20 bg-gradient-to-br from-yellow-500/5 to-orange-500/5">
                <div className="text-2xl sm:text-3xl font-black text-yellow-400 mb-2">24/7</div>
                <div className="text-xs sm:text-sm font-medium text-slate-400 uppercase tracking-wider">Premium Support</div>
                <div className="text-xs text-slate-500 mt-1">Always here to help you succeed</div>
              </div>
            </div>
          </div>
        </section>

        {/* Complete Platform Details */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
              Complete Platform Details
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
            {/* Tokenomics */}
            <div className="space-y-6">
              <div className="glass-effect rounded-xl sm:rounded-2xl p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">Tokenomics</h3>
                
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-cyan-400 mb-3">MEMES Token</h4>
                  <p className="text-gray-300 text-sm mb-4">The ultimate memes token for airdrops, staking, and community rewards</p>
                  
                  <div className="bg-slate-800/50 rounded-lg p-4 border border-cyan-400/20">
                    <div className="text-center">
                      <div className="text-2xl font-black text-cyan-400">1,000,000,000</div>
                      <div className="text-sm text-gray-400">Total Supply</div>
                      <div className="text-xs text-gray-500 mt-1">Fixed supply - no inflation</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h5 className="text-md font-bold text-purple-400">Token Distribution</h5>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg border border-gray-600/20">
                      <div>
                        <div className="text-sm font-medium text-white">Public Sale & Airdrops</div>
                        <div className="text-xs text-gray-400">Community distribution</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-cyan-400">50%</div>
                        <div className="text-xs text-gray-400">500M tokens</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg border border-gray-600/20">
                      <div>
                        <div className="text-sm font-medium text-white">Staking Rewards</div>
                        <div className="text-xs text-gray-400">Long-term incentives</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-400">30%</div>
                        <div className="text-xs text-gray-400">300M tokens</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg border border-gray-600/20">
                      <div>
                        <div className="text-sm font-medium text-white">Team & Development</div>
                        <div className="text-xs text-gray-400">24-month vesting</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-purple-400">20%</div>
                        <div className="text-xs text-gray-400">200M tokens</div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center p-3 bg-slate-800/30 rounded-lg border border-gray-600/20">
                      <div>
                        <div className="text-sm font-medium text-white">Marketing & Partnerships</div>
                        <div className="text-xs text-gray-400">Growth & expansion</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-yellow-400">10%</div>
                        <div className="text-xs text-gray-400">100M tokens</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h5 className="text-md font-bold text-emerald-400 mb-3">Token Utility</h5>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                      Airdrop rewards for task completion
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                      Staking for additional rewards
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                      Referral bonus multipliers
                    </li>
                    <li className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                      Governance voting rights
                    </li>
                  </ul>
                </div>

                <div className="mt-6 p-4 bg-blue-500/10 border border-blue-400/30 rounded-lg">
                  <div className="text-sm text-blue-400 font-medium mb-2">Contract Address</div>
                  <div className="flex items-center justify-between">
                    <span className="text-white font-mono text-xs">0xAbCdEf1234567890AbCdEf1234567890AbCdEf12</span>
                    <button
                      onClick={handleCopyContract}
                      className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded text-xs hover:bg-blue-500/30 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div className="mt-6">
                  <h5 className="text-md font-bold text-cyan-400 mb-3">📄 Documentation</h5>
                  <a
                    href="/whitepaper.pdf"
                    target="_blank"
                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 text-sm"
                  >
                    <span className="mr-2">📄</span>
                    Download Whitepaper
                    <span className="ml-2">⬇️</span>
                  </a>
                  <div className="text-xs text-gray-400 mt-2">Complete technical documentation and tokenomics</div>
                </div>
              </div>
            </div>

            {/* Staking Features */}
            <div className="space-y-6">
              <div className="glass-effect rounded-xl sm:rounded-2xl p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">Staking Features</h3>
                
                <div className="space-y-6">
                  <div className="text-center p-6 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-xl border border-yellow-400/20">
                    <div className="text-4xl mb-3">💰</div>
                    <h4 className="text-lg font-bold text-yellow-400 mb-2">High APY</h4>
                    <p className="text-gray-300 text-sm">Up to 250% APY for long-term staking</p>
                  </div>
                  
                  <div className="text-center p-6 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-xl border border-purple-400/20">
                    <div className="text-4xl mb-3">🔒</div>
                    <h4 className="text-lg font-bold text-purple-400 mb-2">Flexible Periods</h4>
                    <p className="text-gray-300 text-sm">1 month to 1 year staking options</p>
                  </div>
                  
                  <div className="text-center p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-400/20">
                    <div className="text-4xl mb-3">⚡</div>
                    <h4 className="text-lg font-bold text-cyan-400 mb-2">Instant Rewards</h4>
                    <p className="text-gray-300 text-sm">Daily reward distribution</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Roadmap */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
              🗺️ Roadmap
            </h2>
            <p className="text-gray-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
              Our journey to revolutionize the memes ecosystem
            </p>
          </div>

          <div className="space-y-8">
            {/* Q1 2025 */}
            <div className="glass-effect rounded-xl p-6 border border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 to-green-500/10">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">🎉</div>
                <div>
                  <h3 className="text-xl font-bold text-emerald-400">Q1 2025 - Platform Launch</h3>
                  <div className="text-sm text-emerald-300 font-medium">✅ COMPLETED</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-300">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  🎁 Airdrop system launch
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  📱 Social media task integration
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  📧 Email verification system
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  👥 Referral program activation
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  📊 Community dashboard
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full mr-3"></span>
                  🔗 Token smart contract deploy
                </div>
              </div>
            </div>

            {/* Q2 2025 */}
            <div className="glass-effect rounded-xl p-6 border border-cyan-400/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/10">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">⚡</div>
                <div>
                  <h3 className="text-xl font-bold text-cyan-400">Q2 2025 - Enhanced Features</h3>
                  <div className="text-sm text-cyan-300 font-medium">🔄 IN PROGRESS</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-300">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  🎯 Advanced staking pools
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  🏆 Multi-tier reward system
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  📱 Mobile app development
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  🤝 Partnership integrations
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  🔒 Enhanced security features
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
                  🛠️ API for developers
                </div>
              </div>
            </div>

            {/* Q3 2025 */}
            <div className="glass-effect rounded-xl p-6 border border-purple-400/30 bg-gradient-to-br from-purple-500/10 to-indigo-500/10">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">🚀</div>
                <div>
                  <h3 className="text-xl font-bold text-purple-400">Q3 2025 - Ecosystem Expansion</h3>
                  <div className="text-sm text-purple-300 font-medium">🔮 UPCOMING</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-300">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🎨 NFT marketplace launch
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🎮 Play-to-earn games
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🌐 Cross-chain integration
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🗳️ DAO governance system
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🚜 DeFi yield farming
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
                  🏆 Community tournaments
                </div>
              </div>
            </div>

            {/* Q4 2025 */}
            <div className="glass-effect rounded-xl p-6 border border-yellow-400/30 bg-gradient-to-br from-yellow-500/10 to-orange-500/10">
              <div className="flex items-center mb-4">
                <div className="text-2xl mr-3">🌟</div>
                <div>
                  <h3 className="text-xl font-bold text-yellow-400">Q4 2025 - Future Innovation</h3>
                  <div className="text-sm text-yellow-300 font-medium">🎯 PLANNED</div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-300">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  🤖 AI-powered recommendations
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  🌌 Metaverse integration
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  📈 Advanced analytics
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  🌍 Global expansion
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  🏢 Enterprise partnerships
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3"></span>
                  🚀 Next-gen features
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="glass-effect rounded-xl p-6 border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30">
              <h5 className="text-lg font-bold text-white mb-4 text-center">Overall Progress</h5>
              <div className="w-full bg-slate-800/60 rounded-xl h-4 mb-4 border border-gray-400/20 shadow-inner">
                <div className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400 h-4 rounded-xl w-2/5 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-400 mb-2">40%</div>
                <div className="text-sm text-gray-400">Revolutionizing the memes ecosystem, one milestone at a time</div>
                <div className="flex justify-center mt-4 space-x-4 text-xs text-gray-500">
                  <span>Launch</span>
                  <span>Growth</span>
                  <span>Expansion</span>
                  <span>Innovation</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-300 text-base sm:text-lg">
              Everything you need to know about MemeStake
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {[
              {
                question: "What is MemeStake?",
                answer: "MemeStake is a comprehensive cryptocurrency platform that combines meme coin staking with gamified user engagement. Users can participate in task-based airdrops, stake various meme tokens, and earn rewards through our referral system."
              },
              {
                question: "How do I earn rewards?",
                answer: "You can earn rewards by completing social media tasks, referring friends, and staking your MEMES tokens. Each completed task earns you airdrop tokens, while referrals provide bonus multipliers."
              },
              {
                question: "Is my investment safe?",
                answer: "Yes, MemeStake uses industry-standard security measures including smart contract audits, secure wallet integration, and transparent tokenomics. All transactions are recorded on the blockchain for complete transparency."
              },
              {
                question: "When can I withdraw my tokens?",
                answer: "Airdrop tokens can be claimed immediately after completing all required tasks. Staked tokens follow the staking period you choose (1 month to 1 year), while referral tokens will be distributed slot-by-slot after coin launch."
              },
              {
                question: "What are the tokenomics?",
                answer: "MEMES has a fixed supply of 1 billion tokens: 50% for public sale & airdrops, 30% for staking rewards, 20% for team & development (24-month vesting), and 10% for marketing & partnerships."
              },
              {
                question: "How does staking work?",
                answer: "Stake your MEMES tokens for flexible periods (1 month to 1 year) and earn up to 250% APY. Rewards are distributed daily, and you can choose your staking duration based on your investment strategy."
              }
            ].map((faq, index) => (
              <div key={index} className="glass-effect rounded-xl border border-gray-500/20 bg-gradient-to-br from-slate-900/30 to-slate-800/30 overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-slate-800/30 transition-colors"
                  data-testid={`button-faq-${index}`}
                >
                  <span className="font-medium text-white">{faq.question}</span>
                  <div className="flex items-center">
                    <span className="text-cyan-400 font-medium text-sm mr-2">Show</span>
                    <ChevronDown 
                      className={`w-5 h-5 text-cyan-400 transition-transform duration-200 ${
                        expandedFaq === index ? 'rotate-180' : ''
                      }`} 
                    />
                  </div>
                </button>
                {expandedFaq === index && (
                  <div className="px-6 pb-4">
                    <p className="text-gray-300 text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/30 rounded-xl">
              <div className="text-2xl mr-3">💬</div>
              <div>
                <h4 className="text-lg font-bold text-cyan-400 mb-1">Still need help?</h4>
                <p className="text-gray-300 text-sm mb-3">Our community team is here to help you get started with MemeStake</p>
                <a
                  href="https://t.me/memestake_official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 text-sm"
                  data-testid="link-contact-support"
                >
                  Contact Support
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Ready to Shape the Future Section */}
        <section className="glass-effect rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 text-center border border-purple-500/30 bg-gradient-to-br from-purple-900/20 via-indigo-900/10 to-blue-900/20 backdrop-blur-xl shadow-2xl">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-cyan-500/10 to-emerald-500/10 rounded-2xl blur-3xl"></div>
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-4 sm:mb-6">
                Ready to Shape the Future?
              </h2>
              <p className="text-gray-300 text-base sm:text-lg md:text-xl mb-6 sm:mb-8 max-w-3xl mx-auto leading-relaxed">
                Join thousands of innovators, creators, and meme enthusiasts building the next generation of decentralized culture.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                <a
                  href="https://t.me/memestake_official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative px-8 py-4 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl text-white font-bold text-lg hover:from-purple-600 hover:to-cyan-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 transform hover:scale-105 inline-flex items-center space-x-3"
                  data-testid="button-join-community"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
                  </svg>
                  <span>Join Our Community</span>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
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
                  className="group relative px-10 py-5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl text-white font-bold text-lg hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-cyan-500/25 transform hover:scale-105 inline-flex items-center space-x-3"
                  data-testid="button-share-earn"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                  </svg>
                  <span>{shareCopied ? '✓ Message Copied!' : 'Share & Earn Rewards'}</span>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"></div>
                </button>
              </div>
              
              <div className="mt-8 text-sm text-slate-500">
                <p>🔒 Secure • 🌍 Global • ⚡ Instant</p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="glass-effect rounded-2xl p-6 text-center border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5 mt-6">
          {/* Social Media Icons */}
          <div className="flex justify-center items-center gap-4 mb-4">
            <a
              href="https://t.me/memestake_official"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-blue-500/30"
              data-testid="link-telegram"
            >
              <SiTelegram className="w-5 h-5 text-white" />
            </a>
            <a
              href="https://twitter.com/memestake_official"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-gradient-to-br from-gray-800 to-black rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-gray-500/30"
              data-testid="link-twitter"
            >
              <SiX className="w-5 h-5 text-white" />
            </a>
            <a
              href="https://youtube.com/@memestake_official"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-red-500/30"
              data-testid="link-youtube"
            >
              <SiYoutube className="w-5 h-5 text-white" />
            </a>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap justify-center gap-6 mb-4">
            <a href="#about" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium text-sm">About</a>
            <a href="#staking" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium text-sm">Staking</a>
            <a href="#whitepaper" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium text-sm">Whitepaper</a>
            <a href="#smart-contract" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium text-sm">Smart Contract</a>
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-600/30 pt-4">
            <p className="text-gray-500 text-sm">© 2025 MemeStake. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}