import { useState, useEffect, useCallback, useMemo } from "react";
import { ChevronDown, Wallet, RefreshCw, Gift, Trophy } from "lucide-react";
import { SiTelegram, SiX, SiYoutube, SiDiscord, SiWhatsapp, SiFacebook, SiInstagram } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import { useWallet } from "@/contexts/WalletContext";
import { WalletBalance } from "@/components/wallet-balance";
import communityBg from '@/assets/community-bg.png';

export default function Dashboard() {
  const { 
    walletAddress, 
    isConnected, 
    connectWallet, 
    isConnecting, 
    referralData, 
    isLoadingContract,
    claimAirdrop,
    claimComm,
    isClaimingAirdrop,
    isClaimingComm,
    isContractInitialized,
    refreshContractData,
    dbReferralCount,
    isLoadingDbReferrals,
    refreshDbReferralData
  } = useWallet();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoadingOtp, setIsLoadingOtp] = useState(false);
  const [isLoadingVerification, setIsLoadingVerification] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  
  // Get referrer from URL query parameter
  const [referrerWallet, setReferrerWallet] = useState<string | null>(null);
  
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [airdropClaimed, setAirdropClaimed] = useState(false);
  const [holdersAnimating, setHoldersAnimating] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);
  const [claimMessage, setClaimMessage] = useState<string>("");
  const [claimError, setClaimError] = useState<string>("");
  const [userStatus, setUserStatus] = useState<{
    exists: boolean;
    userId?: string;
    isExported: boolean;
    isEmailVerified: boolean;
    email?: string;
    hasClaimedAirdrop?: boolean;
  } | null>(null);
  const [isLoadingUserStatus, setIsLoadingUserStatus] = useState(false);

  // Real contract address for MEMES token on BNB Chain
  const MEMES_CONTRACT_ADDRESS = "0x742d35cc6633c0532925a3b8d8e4c0c8f5c12edd";
  
  // Generate referral link based on wallet address
  const referralCode = walletAddress ? walletAddress.slice(-6).toUpperCase() : "ABC123";
  const referralLink = `https://memestake.com/dashboard?ref=${walletAddress || referralCode}`;

  // Function to fetch user status from database
  const fetchUserStatus = useCallback(async (address: string) => {
    if (!address) return;
    
    setIsLoadingUserStatus(true);
    try {
      const response = await apiRequest("GET", `/api/users/status/${address}`);
      const data = await response.json();
      setUserStatus(data);
      
      // Sync local emailVerified state with server truth
      if (data.isEmailVerified) {
        setEmailVerified(true);
      }
    } catch (error) {
      console.error("Error fetching user status:", error);
      setUserStatus({ exists: false, isExported: false, isEmailVerified: false });
    } finally {
      setIsLoadingUserStatus(false);
    }
  }, []);

  // Calculate claimable amount from wei to MEMES tokens
  const getClaimableAmount = useMemo(() => {
    if (!referralData?.userClaimable || referralData.userClaimable === "0") {
      return 0;
    }
    
    // Convert from wei (18 decimals) to readable token amount
    const amount = parseFloat(referralData.userClaimable) / 1e18;
    return Math.floor(amount); // Round down to avoid displaying decimals
  }, [referralData?.userClaimable]);

  const downloadPrivacyPolicy = () => {
    const content = `MEMESTAKE PRIVACY POLICY

Information We Collect:
We collect email addresses for account creation, wallet addresses for token distribution, and social media activity for task verification. All data is encrypted and securely stored.

How We Use Your Data:
Your information is used to manage your MemeStake account, distribute MEMES tokens, track referral rewards, and verify completion of social media tasks. We never sell your personal data.

Token & Wallet Security:
We only require your wallet address to send tokens directly to your wallet. We never request private keys or seed phrases. All MEMES token distributions are processed on BNB Chain.

Data Protection:
We implement industry-standard security measures to protect your data. You can request data deletion by contacting our support team via Telegram.

Contact: https://t.me/memestake_official
Last Updated: ${new Date().toLocaleDateString()}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MemeStake-Privacy-Policy.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadTermsOfService = () => {
    const content = `MEMESTAKE TERMS OF SERVICE

Platform Usage:
MemeStake is a decentralized meme coin staking platform. By using our services, you agree to complete social media tasks honestly and maintain only one account per person.

Token Distribution:
MEMES tokens are distributed through our decentralized airdrop system directly to your wallet. Token amounts and distribution schedules may vary based on platform participation and referral activity.

Staking & Rewards:
Staking rewards are calculated based on pool participation and are subject to market conditions. All staking activities occur on BNB Chain with BEP-20 compatible tokens.

Community Guidelines:
Users must follow community guidelines in our Telegram groups and social platforms. Spam, fake task completion, or multiple accounts will result in account suspension.

Risk Disclaimer:
Cryptocurrency investments carry risk. MEMES tokens are experimental digital assets. Only participate with funds you can afford to lose. We are not responsible for market volatility or token value changes.

Contact: https://t.me/memestake_official
Last Updated: ${new Date().toLocaleDateString()}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MemeStake-Terms-of-Service.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };
  const [showInvitationBar, setShowInvitationBar] = useState(true);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: SiTelegram, completed: false, url: "https://t.me/memestake_group" },
    { id: 2, name: "Join Telegram Channel", icon: SiTelegram, completed: false, url: "https://t.me/memestake_official" },
    { id: 3, name: "Follow on Twitter/X", icon: SiX, completed: false, url: "https://twitter.com/memestake_official" },
    { id: 4, name: "Subscribe YouTube", icon: SiYoutube, completed: false, url: "https://youtube.com/@memestake_official" }
  ]);

  // Memoized calculations for better performance
  const allTasksCompleted = useMemo(() => tasks.every(task => task.completed), [tasks]);
  const isEligible = useMemo(() => emailVerified && allTasksCompleted && isConnected, [emailVerified, allTasksCompleted, isConnected]);
  
  // Can show claim button based on server data (not local state)
  const canShowClaim = useMemo(() => {
    return !!(userStatus?.exists && userStatus.isEmailVerified && userStatus.isExported && !userStatus.hasClaimedAirdrop && isConnected);
  }, [userStatus, isConnected]);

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

  // Get referrer from URL query parameter on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get('ref');
    if (ref) {
      setReferrerWallet(ref);
      console.log('Referrer wallet from URL:', ref);
    }
  }, []);

  // Fetch user status when wallet is connected
  useEffect(() => {
    if (walletAddress) {
      fetchUserStatus(walletAddress);
    } else {
      setUserStatus(null);
    }
  }, [walletAddress, fetchUserStatus]);

  // Optimized: Single interval for airdrop total updates
  useEffect(() => {
    const interval = setInterval(() => {
      setAirdropTotal(prev => {
        const newTotal = prev + Math.floor(Math.random() * 3) + 1;
        setHoldersAnimating(true);
        setTimeout(() => setHoldersAnimating(false), 500);
        return newTotal;
      });
    }, 4000); // Single optimized interval

    return () => clearInterval(interval);
  }, []);

  const handleGetOtp = useCallback(async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setOtpError("Please enter a valid email address");
      return;
    }

    setIsLoadingOtp(true);
    setOtpError("");
    
    try {
      const response = await apiRequest("POST", "/api/auth/send-otp", { email }) as any;
      setOtpSent(true);
      setUserId(response.userId);
      
      // Store email in localStorage for wallet context to use
      localStorage.setItem('verifiedEmail', email);
      
      alert("OTP sent to your email! Check your inbox.");
    } catch (error) {
      setOtpError("Failed to send OTP. Please try again.");
    } finally {
      setIsLoadingOtp(false);
    }
  }, [email]);

  const handleVerifyOtp = useCallback(async () => {
    if (!otp || otp.length !== 6) {
      setVerificationError("Please enter a valid 6-digit OTP");
      return;
    }

    setIsLoadingVerification(true);
    setVerificationError("");
    
    try {
      const requestBody: { email: string; otp: string; walletAddress?: string; referrer?: string } = { email, otp };
      
      // Add wallet address if connected - secure approach during OTP verification
      if (walletAddress) {
        requestBody.walletAddress = walletAddress;
      }
      
      // Add referrer wallet address if available, or get defaultReferrer from contract
      if (referrerWallet) {
        requestBody.referrer = referrerWallet;
      } else if (isContractInitialized && !referrerWallet) {
        // Get defaultReferrer from smart contract when no URL ref parameter is provided
        try {
          const { contractService } = await import("@/lib/contract");
          const defaultReferrer = await contractService.getDefaultReferrer();
          if (defaultReferrer && defaultReferrer !== "" && defaultReferrer !== "0x0000000000000000000000000000000000000000") {
            requestBody.referrer = defaultReferrer;
            console.log("Using defaultReferrer from contract:", defaultReferrer);
          }
        } catch (error) {
          console.log("Failed to get defaultReferrer from contract:", error);
        }
      }
      
      await apiRequest("POST", "/api/auth/verify-otp", requestBody);
      setEmailVerified(true);
      setOtpSent(false);
      
      // Store verified email in localStorage for wallet context to use
      localStorage.setItem('verifiedEmail', email);
      
      alert("Email verified successfully!");
    } catch (error) {
      setVerificationError("Invalid OTP. Please try again.");
    } finally {
      setIsLoadingVerification(false);
    }
  }, [email, otp, walletAddress, referrerWallet, isContractInitialized]);

  const handleTaskClick = useCallback((task: any) => {
    if (!emailVerified || task.completed) return;
    
    // Open the social media link
    window.open(task.url, '_blank');
    
    // Update task status to completed immediately after clicking link
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, completed: true } : t
    ));
  }, [emailVerified]);

  const handleTaskComplete = async (taskId: number) => {
    // This function is no longer needed since tasks complete automatically on click
  };

  const handleCopyContract = useCallback(() => {
    const REFERRAL_CONTRACT_ADDRESS = "0x90950A338595dD5438F71839f01a882632a54587";
    navigator.clipboard.writeText(REFERRAL_CONTRACT_ADDRESS);
    alert("Smart contract address copied!");
  }, []);

  const handleClaimAirdrop = useCallback(async () => {
    setClaimMessage("");
    setClaimError("");
    
    if (!userStatus?.userId) {
      setClaimError("User ID not available. Please refresh and try again.");
      return;
    }
    
    try {
      const tx = await claimAirdrop();
      setClaimMessage(`Airdrop claim transaction submitted: ${tx.hash}`);
      setAirdropClaimed(true);
      console.log("Airdrop claimed successfully:", tx);
      
      // Update database to mark airdrop as claimed
      try {
        const response = await fetch(`/api/users/${userStatus.userId}/airdrop/claim`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (response.ok) {
          console.log("Database updated: Airdrop marked as claimed");
          // Refresh user status to reflect the change
          if (walletAddress) {
            fetchUserStatus(walletAddress);
          }
        } else {
          console.error("Failed to update database claim status");
        }
      } catch (dbError) {
        console.error("Error updating database:", dbError);
        // Don't show this error to user since the blockchain claim was successful
      }
    } catch (error: any) {
      const errorMessage = error?.reason || error?.message || "Failed to claim airdrop";
      setClaimError(`Error claiming airdrop: ${errorMessage}`);
      console.error("Airdrop claim error:", error);
    }
  }, [claimAirdrop, userStatus?.userId, fetchUserStatus]);

  const handleClaimComm = useCallback(async () => {
    setClaimMessage("");
    setClaimError("");
    
    try {
      const tx = await claimComm();
      setClaimMessage(`Commission claim transaction submitted: ${tx.hash}`);
      console.log("Commission claimed successfully:", tx);
    } catch (error: any) {
      const errorMessage = error?.reason || error?.message || "Failed to claim commission";
      setClaimError(`Error claiming commission: ${errorMessage}`);
      console.error("Commission claim error:", error);
    }
  }, [claimComm]);

  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Wallet Connection Section - Show if not connected */}
        {!isConnected && (
          <section className="modern-card elevation-2 bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/30">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto">
                <Wallet className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Connect Your Wallet</h2>
              <p className="text-gray-300 max-w-md mx-auto">
                Connect your wallet to access the MemeStake airdrop dashboard and claim your tokens.
              </p>
              <button 
                onClick={() => connectWallet()}
                disabled={isConnecting}
                className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-black font-semibold text-lg rounded-xl transition-all duration-200 flex items-center gap-2 mx-auto"
                data-testid="button-connect-wallet-dashboard"
              >
                <Wallet className="w-5 h-5" />
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </button>
            </div>
          </section>
        )}

        {/* Wallet Balance Section - Show if connected */}
        {isConnected && (
          <div className="max-w-4xl mx-auto">
            <WalletBalance />
          </div>
        )}
        
        {/* Airdrop Countdown - Mobile Responsive */}
        <section className="flex justify-center mb-6">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 rounded-2xl sm:rounded-full bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/40 backdrop-blur-sm max-w-full">
            <span className="text-yellow-400 text-base sm:text-lg font-medium whitespace-nowrap">⏰ Airdrop ends in:</span>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-center min-w-0">
                <div className="text-2xl sm:text-3xl font-bold text-yellow-400">{countdown.days}</div>
                <div className="text-sm sm:text-base text-gray-300">Days</div>
              </div>
              <span className="text-yellow-400 text-xl sm:text-2xl">:</span>
              <div className="text-center min-w-0">
                <div className="text-2xl sm:text-3xl font-bold text-yellow-400">{countdown.hours}</div>
                <div className="text-sm sm:text-base text-gray-300">Hours</div>
              </div>
              <span className="text-yellow-400 text-xl sm:text-2xl">:</span>
              <div className="text-center min-w-0">
                <div className="text-2xl sm:text-3xl font-bold text-yellow-400">{countdown.minutes}</div>
                <div className="text-sm sm:text-base text-gray-300">Min</div>
              </div>
              <span className="text-yellow-400 text-xl sm:text-2xl">:</span>
              <div className="text-center min-w-0">
                <div className="text-2xl sm:text-3xl font-bold text-yellow-400">{countdown.seconds}</div>
                <div className="text-sm sm:text-base text-gray-300">Sec</div>
              </div>
            </div>
          </div>
        </section>

        {/* News Bar - Theme Styled */}
        {showInvitationBar && (
          <section className="flex justify-center mb-6">
            <div className="w-full max-w-4xl bg-gradient-to-r from-black to-gray-900 border border-yellow-500/30 rounded-2xl p-4 relative overflow-hidden">
              <div className="overflow-hidden whitespace-nowrap pr-10 sm:pr-12">
                <div className="animate-marquee inline-block text-yellow-400 font-medium text-sm sm:text-base">
                  🚀 MemeStake <span className="text-yellow-400 font-black">DECENTRALIZED AIRDROP</span> is LIVE! Complete social tasks to claim exclusive MEMES tokens <span className="text-yellow-400 font-black">DIRECT IN YOUR WALLET</span> • Invite friends for bonus rewards • Join our Telegram community for real-time updates
                </div>
              </div>
              <button 
                onClick={() => setShowInvitationBar(false)}
                className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-yellow-500/20 hover:bg-red-600/20 border border-yellow-500/30 hover:border-red-500 text-yellow-400 hover:text-red-600 transition-all duration-300"
                data-testid="button-close-invitation"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </section>
        )}

        {/* Main Airdrop Section */}
        <section className="modern-card elevation-2 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30">
          <div className="text-center mb-8">
            <h1 className="text-display text-white mb-3">
              Claim Your MEMES Airdrop
            </h1>
            <p className="text-gray-300">
              Complete the verification steps below to claim your exclusive MEMES tokens from our <span className="text-yellow-400 font-semibold">decentralized airdrop</span> <span className="text-yellow-400 font-semibold">direct in your wallet</span> and join our growing community.
            </p>
          </div>

          {/* Sequential Steps Layout */}
          <div className="space-y-8">
            
            {/* 1. Email Verification */}
            <div>
              <h3 className="text-h2 text-white mb-4">1. Email Verification</h3>
                <div className="space-y-3">
                  {!emailVerified ? (
                    <>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="input-field flex-1 w-full"
                          placeholder="Enter your email"
                          data-testid="input-email"
                        />
                        <div className="flex gap-2 sm:gap-3">
                          <button 
                            onClick={handleGetOtp}
                            disabled={isLoadingOtp || !email}
                            className="btn-primary disabled:opacity-50 flex-1 sm:flex-none px-4 sm:px-6"
                            data-testid="button-send-otp"
                          >
                            <div className="text-black font-medium text-sm sm:text-base">{isLoadingOtp ? "Sending..." : "📧 Send OTP"}</div>
                          </button>
                          <button 
                            onClick={() => { setEmailVerified(true); setUserId('test-user-123'); }}
                            className="px-3 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400/20 to-amber-400/20 border border-yellow-400/30 text-center hover:bg-yellow-400/30 transition-all duration-300 flex-1 sm:flex-none"
                            data-testid="button-skip-testing"
                          >
                            <div className="text-yellow-400 font-semibold text-sm sm:text-base">🚀 Skip</div>
                          </button>
                        </div>
                      </div>
                      
                      {otpSent && (
                        <div className="space-y-3">
                          <p className="text-yellow-400 text-xs text-center">
                            📧 Check your spam folder for OTP
                          </p>
                          <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="flex-1 rounded-xl border border-yellow-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-yellow-400 w-full"
                            placeholder="Enter 6-digit OTP"
                            data-testid="input-otp"
                          />
                          <button 
                            onClick={handleVerifyOtp}
                            disabled={isLoadingVerification || !otp}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-yellow-400/20 to-amber-400/20 border border-yellow-400/30 text-center hover:bg-yellow-400/30 transition-all duration-300 disabled:opacity-50 w-full sm:w-auto"
                            data-testid="button-verify-otp"
                          >
                            <div className="text-yellow-400 font-semibold">{isLoadingVerification ? "Verifying..." : "✅ Verify"}</div>
                          </button>
                          </div>
                        </div>
                      )}
                      
                      {otpError && <p className="text-red-400 text-sm">{otpError}</p>}
                      {verificationError && <p className="text-red-400 text-sm">{verificationError}</p>}
                    </>
                  ) : (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-yellow-400/10 to-amber-400/10 border border-yellow-400/30 text-center">
                      <p className="text-yellow-400 flex items-center justify-center gap-2">
                        ✅ Your email is verified successfully.
                      </p>
                    </div>
                  )}
                </div>
              </div>

            {/* 2. Social Media Tasks */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-yellow-400">2. Social Media Tasks</h3>
                
                {!emailVerified ? (
                  <div className="mb-4 p-6 rounded-xl bg-gradient-to-r from-yellow-400/10 to-orange-400/10 border border-yellow-400/30 text-center">
                    <p className="text-yellow-400 text-lg font-medium flex items-center justify-center gap-2">
                      🔒 Verify your email first to unlock tasks
                    </p>
                  </div>
                ) : (
                  <div className="mb-4 p-6 rounded-xl bg-gradient-to-r from-yellow-400/10 to-amber-400/10 border border-yellow-400/30 text-center">
                    <p className="text-yellow-400 text-lg font-medium flex items-center justify-center gap-2">
                      ✅ Email verified! Complete tasks below to claim your airdrop
                    </p>
                  </div>
                )}
                
                {/* Tasks */}
                <div className="space-y-3">
                  {tasks.map((task) => {
                    const IconComponent = task.icon;
                    const isLocked = !emailVerified;
                    return (
                      <div 
                        key={task.id}
                        className="w-full flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-gray-400/30 bg-gradient-to-r from-gray-400/5 to-slate-400/5 gap-3 sm:gap-0" 
                        data-testid={`task-${task.id}`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <IconComponent className={`w-5 h-5 flex-shrink-0 ${isLocked ? 'text-gray-500' : 'text-yellow-400'}`} />
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className={`font-medium truncate ${isLocked ? 'text-gray-500' : 'text-white'}`}>{task.name}</span>
                            {!isLocked && !task.completed && (
                              <button 
                                onClick={() => handleTaskClick(task)}
                                className="text-yellow-400 text-xs sm:text-sm text-left hover:text-yellow-300 transition-colors truncate"
                              >
                                Click on link and fulfill task
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                          <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${
                            isLocked ? 'bg-gray-500/20 text-gray-500' : 
                            task.completed ? 'bg-yellow-400/20 text-yellow-400' : 'bg-orange-400/20 text-orange-400'
                          }`}>
                            {isLocked ? 'Locked' : task.completed ? 'Done' : 'Pending'}
                          </span>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                            isLocked ? 'bg-gray-500/30 text-gray-500' :
                            task.completed ? 'bg-yellow-400 text-black' : 'bg-gray-400/30 text-gray-400'
                          }`}>
                            {isLocked ? '🔒' : task.completed ? '✓' : '○'}
                          </div>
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
                    ? 'bg-yellow-400/20 text-yellow-400' 
                    : 'bg-orange-400/20 text-orange-400'
                }`}>
                  {emailVerified ? tasks.filter(t => t.completed).length : 0}/{tasks.length} Tasks
                </div>
              </div>
            </div>

            {/* 3. Your Airdrop Status */}
            <div>
              <h3 className="text-xl font-semibold mb-4 text-yellow-400">3. Your Airdrop Status</h3>
                
                {/* Show claim section if user can claim based on server data */}
                {canShowClaim ? (
                  <div className="p-6 rounded-xl bg-gradient-to-r from-yellow-400/10 to-amber-400/10 border border-yellow-400/30 text-center space-y-4">
                    {userStatus?.hasClaimedAirdrop ? (
                      /* User has already claimed airdrop */
                      <div className="space-y-2">
                        <h4 className="text-green-400 text-xl font-bold">✅ Airdrop Claimed!</h4>
                        <p className="text-green-300 font-medium">
                          You have successfully claimed your MEMES airdrop tokens.
                        </p>
                      </div>
                    ) : (
                      /* User is exported but hasn't claimed yet - show claim button */
                      <>
                        <div className="space-y-2">
                          <h4 className="text-yellow-400 text-xl font-bold">🎉 Congratulations!</h4>
                          <p className="text-yellow-300 font-medium">
                            You have completed all tasks and are verified! You can now claim your airdrop.
                          </p>
                          {getClaimableAmount > 0 && (
                            <div className="p-4 bg-blue-500/20 rounded-xl border border-blue-400/50">
                              <p className="text-yellow-300 text-lg font-bold">
                                Your Airdrop Token: {getClaimableAmount} MEMES
                              </p>
                            </div>
                          )}
                        </div>
                        
                        {/* Claim Airdrop Button - Show when user is exported and hasn't claimed */}
                        <button 
                          onClick={handleClaimAirdrop}
                          disabled={isClaimingAirdrop}
                          className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold rounded-xl transition-all duration-300"
                          data-testid="button-claim-airdrop"
                        >
                          {isClaimingAirdrop ? "Processing..." : "🚀 Claim Your Airdrop Tokens"}
                        </button>
                      </>
                    )}
                  </div>
                ) : isEligible ? (
                  <div className="p-6 rounded-xl bg-gradient-to-r from-yellow-400/10 to-amber-400/10 border border-yellow-400/30 text-center space-y-4">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="text-yellow-400 text-xl font-bold">🎉 Congratulations!</h4>
                        <p className="text-yellow-300 font-medium">
                          Completed your tasks and you will be eligible for claiming airdrop once we verify!
                        </p>
                      </div>
                      
                      {/* Show loading or claimable amount info */}
                      {isLoadingUserStatus ? (
                        <p className="text-gray-400">Checking your status...</p>
                      ) : getClaimableAmount > 0 ? (
                        <div className="p-4 bg-blue-500/20 rounded-xl border border-blue-400/50">
                          <p className="text-yellow-300 text-lg font-bold">
                            Your Airdrop Token: {getClaimableAmount} MEMES
                          </p>
                        </div>
                      ) : null}
                    </div>
                    
                    {/* Manual refresh button for contract data */}
                    {isConnected && isContractInitialized && !isLoadingContract && !referralData && (
                      <button 
                        onClick={refreshContractData}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-all duration-200"
                        data-testid="button-refresh-contract"
                      >
                        🔄 Refresh Contract Data
                      </button>
                    )}

                  </div>
              ) : (
                <div className="p-6 rounded-xl bg-gradient-to-r from-orange-400/10 to-red-400/10 border border-orange-400/30 text-center space-y-4">
                  <p className="text-orange-400 font-medium">
                    Complete your social media tasks{!isConnected && " and connect your wallet"} to claim your airdrop tokens
                  </p>
                  {!isConnected && (
                    <p className="text-gray-400 text-sm">
                      🔗 Wallet connection required for token distribution
                    </p>
                  )}
                  
                  {/* Smart Contract Claim Buttons */}
                  {isConnected && isContractInitialized && !isLoadingContract && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

                      {/* Claim Commission Button - Only show if referralPer > 0 */}
                      {referralData && BigInt(referralData.referralPer) > BigInt(0) && (
                        <button
                          onClick={handleClaimComm}
                          disabled={isClaimingAirdrop || isClaimingComm}
                          className="w-full p-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 text-white rounded-lg transition-all duration-200 flex items-center justify-center gap-3 group"
                          data-testid="button-claim-commission-contract"
                        >
                          {isClaimingComm ? (
                            <RefreshCw className="w-5 h-5 animate-spin" />
                          ) : (
                            <Trophy className="w-5 h-5 group-hover:scale-110 transition-transform" />
                          )}
                          <span className="font-medium">
                            {isClaimingComm ? "Claiming..." : "Claim Commission"}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                  
                  {/* Success/Error Messages */}
                  {(claimMessage || claimError) && (
                    <div className="mt-4">
                      {claimMessage && (
                        <div className="p-3 bg-green-500/20 border border-green-500/40 rounded-lg text-green-400 text-sm" data-testid="text-claim-success">
                          {claimMessage}
                        </div>
                      )}
                      {claimError && (
                        <div className="p-3 bg-red-500/20 border border-red-500/40 rounded-lg text-red-400 text-sm" data-testid="text-claim-error">
                          {claimError}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Referral Section */}
        <section className="modern-card elevation-2 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30">
          <div>
            <h3 className="text-xl font-semibold mb-4 text-yellow-400">4. Referral</h3>
                <div className="space-y-4">
                  {/* Referral Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="text-center">
                      <div className="text-white text-sm mb-1">Your Referrals:</div>
                      <div className="text-2xl font-bold text-yellow-400" data-testid="text-referral-count-legacy">
                        {(isLoadingContract || isLoadingDbReferrals) ? '...' : (
                          // Prioritize contract data when wallet is connected, fallback to database
                          isConnected && referralData?.userReferrals ? 
                            Number(referralData.userReferrals) : 
                            (dbReferralCount ?? 0)
                        )}
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-white text-sm mb-1">Your Referral Tokens:</div>
                      <div className="text-2xl font-bold text-yellow-400" data-testid="text-referral-tokens">
                        {isLoadingContract ? '...' : (referralData?.userReferralTokens ? Number(referralData.userReferralTokens).toLocaleString() : '0')}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-gray-400 text-sm text-center">
                    Referral tokens will be claimed slot by slot after tokens launching
                  </p>
                  
                  {/* Referral Link */}
                  <div>
                    <div className="text-white text-sm mb-2">Your Referral Link:</div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={referralLink}
                        readOnly
                        className="flex-1 rounded-xl border border-yellow-400/30 bg-black/30 px-4 py-3 text-white text-sm focus:outline-none focus:border-yellow-400 w-full sm:min-w-0"
                        data-testid="input-referral-link"
                      />
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(referralLink);
                          setReferralCopied(true);
                          setTimeout(() => setReferralCopied(false), 2000);
                        }}
                        className={`px-4 sm:px-6 py-3 rounded-xl ${referralCopied ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 border border-green-400/30' : 'bg-gradient-to-r from-yellow-400/20 to-amber-400/20 border border-yellow-400/30 hover:bg-yellow-400/30'} transition-all duration-300 w-full sm:w-auto`}
                        data-testid="button-copy-referral"
                      >
                        <div className={`font-semibold flex items-center justify-center gap-2 ${referralCopied ? 'text-green-400' : 'text-yellow-400'}`}>
                          {referralCopied ? (
                            <>
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              Copied
                            </>
                          ) : (
                            'Copy'
                          )}
                        </div>
                      </button>
                    </div>
                  </div>
            </div>
          </div>
        </section>

        {/* MemeStake Community */}
        <section className="glass-effect rounded-2xl border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 relative overflow-hidden">
          {/* Background Image */}
          <div 
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `url(${communityBg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />
          
          <div className="relative z-10 p-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                MemeStake Community
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                Building the future of decentralized meme culture with innovation, transparency, and community-first principles.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
              
              {/* Total Live Holders */}
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div 
                  className={`text-3xl font-bold text-yellow-400 mb-2 transition-all duration-500 ${
                    holdersAnimating 
                      ? 'scale-110 text-yellow-400 drop-shadow-[0_0_15px_rgba(255,255,0,0.8)] animate-pulse' 
                      : 'scale-100'
                  }`} 
                  data-testid="stat-total-holders"
                >
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-white font-semibold mb-1">Total Live Holders</div>
                <div className="text-gray-400 text-sm">Growing every second</div>
              </div>

              {/* Community Members */}
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-3xl font-bold text-yellow-400 mb-2">
                  47K+
                </div>
                <div className="text-white font-semibold mb-1">Community Members</div>
                <div className="text-gray-400 text-sm">Active participants worldwide</div>
              </div>

              {/* MEMES Distributed */}
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-3xl font-bold text-yellow-400 mb-2">
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-white font-semibold mb-1">MEMES Distributed</div>
                <div className="text-gray-400 text-sm">Rewarded to our community</div>
              </div>

              {/* Premium Support */}
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-3xl font-bold text-yellow-400 mb-2">
                  24/7
                </div>
                <div className="text-white font-semibold mb-1">Premium Support</div>
                <div className="text-gray-400 text-sm">Always here to help you succeed</div>
              </div>
            </div>

            {/* Ready to Shape the Future */}
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-white mb-4">Ready to Shape the Future?</h3>
              <p className="text-gray-400 text-lg mb-6 max-w-3xl mx-auto">
                Join thousands of innovators, creators, and meme enthusiasts building the next generation of decentralized culture.
              </p>
              
              {/* Call to Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <a 
                  href="https://t.me/memestake_group"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-black rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 shadow-lg hover:shadow-yellow-500/25"
                  data-testid="button-join-community"
                >
                  Join Our Community
                </a>
                <div className="text-center space-y-3">
                  <p className="text-gray-300 text-sm leading-relaxed">
                    💡 <span className="text-yellow-400 font-semibold">Want to share your referral link to friends and relatives on social media?</span><br/>
                    Just click the button below - it's <span className="text-yellow-400 font-semibold">easy for sharing</span> and you earn rewards for every successful referral!
                  </p>
                  <button 
                    onClick={() => setShowShareModal(true)}
                    className="px-8 py-4 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-400/30 text-yellow-400 rounded-xl font-semibold hover:bg-yellow-500/30 transition-all duration-300" 
                    data-testid="button-share-earn"
                  >
                    Share & Earn Rewards
                  </button>
                </div>
              </div>
            </div>

            {/* Security Features */}
            <div className="flex justify-center items-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <span>🔒</span>
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🌍</span>
                <span>Global</span>
              </div>
              <div className="flex items-center gap-2">
                <span>⚡</span>
                <span>Instant</span>
              </div>
            </div>
          </div>
        </section>

        {/* Complete Platform Details */}
        <section id="tokenomics" className="glass-effect rounded-2xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-white">Complete Platform Details</h2>
          
          {/* Tokenomics */}
          <div className="mb-12">
            <h3 className="text-xl font-bold text-yellow-400 mb-6">Tokenomics</h3>
            
            {/* MEMES Token Overview */}
            <div className="glass-effect rounded-xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 mb-8">
              <div className="text-center mb-6">
                <h4 className="text-2xl font-bold text-yellow-400 mb-2">MEMES Token</h4>
                <p className="text-gray-400 mb-4">The ultimate memes token for airdrops, staking, and community rewards</p>
                
                {/* Token Details - Mobile Responsive */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-6 text-xs">
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Token Name</div>
                    <div className="text-yellow-400 font-semibold">MemeStake</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Token Ticker</div>
                    <div className="text-yellow-400 font-semibold">MEMES</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Blockchain</div>
                    <div className="text-yellow-400 font-semibold">BNB Chain</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Token Type</div>
                    <div className="text-yellow-400 font-semibold">BEP-20</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Decimals</div>
                    <div className="text-yellow-400 font-semibold">18</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Initial Price</div>
                    <div className="text-yellow-400 font-semibold">$0.001</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Market Cap</div>
                    <div className="text-yellow-400 font-semibold">$1M</div>
                  </div>
                  <div className="bg-black/30 border border-gray-600/30 rounded-lg p-3">
                    <div className="text-gray-400 font-medium">Launch Date</div>
                    <div className="text-yellow-400 font-semibold">Q1 2025</div>
                  </div>
                </div>
                
                <div className="text-4xl sm:text-6xl font-bold text-yellow-400 mb-2">1,000,000,000</div>
                <div className="text-white font-semibold text-base sm:text-lg">Total Supply</div>
                <div className="text-gray-400 text-sm sm:text-base">Fixed supply - no inflation</div>
              </div>
              
              {/* Token Distribution */}
              <div className="mb-6">
                <h5 className="text-white font-semibold text-center mb-4">Token Distribution</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-effect rounded-xl p-4 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 text-center">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">50%</div>
                    <div className="text-white text-sm font-medium mb-1">Public Sale & Airdrops</div>
                    <div className="text-gray-400 text-xs">500M tokens</div>
                  </div>
                  <div className="glass-effect rounded-xl p-4 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 text-center">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">30%</div>
                    <div className="text-white text-sm font-medium mb-1">Staking Rewards</div>
                    <div className="text-gray-400 text-xs">300M tokens</div>
                  </div>
                  <div className="glass-effect rounded-xl p-4 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 text-center">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">20%</div>
                    <div className="text-white text-sm font-medium mb-1">Team & Development</div>
                    <div className="text-gray-400 text-xs">200M tokens</div>
                  </div>
                  <div className="glass-effect rounded-xl p-4 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 text-center">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">10%</div>
                    <div className="text-white text-sm font-medium mb-1">Marketing & Partnerships</div>
                    <div className="text-gray-400 text-xs">100M tokens</div>
                  </div>
                </div>
              </div>
              
              {/* Token Utility */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h6 className="text-yellow-400 font-semibold mb-2">Token Utility</h6>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Airdrop rewards for task completion</li>
                    <li>• Referral bonus multipliers</li>
                  </ul>
                </div>
                <div>
                  <div className="mb-2"></div>
                  <ul className="text-gray-300 text-sm space-y-1">
                    <li>• Staking for additional rewards</li>
                    <li>• Governance voting rights</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Contract Address - Mobile Responsive */}
            <div className="text-center mb-8">
              <div className="text-white font-semibold mb-3">Contract Address</div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-2xl mx-auto">
                <div className="flex-1 px-3 sm:px-4 py-3 bg-slate-800/50 rounded-xl border border-gray-500/30 text-gray-300 text-xs sm:text-sm font-mono text-center break-all">
                  0x90950A338595dD5438F71839f01a882632a54587
                </div>
                <button 
                  onClick={handleCopyContract}
                  className="px-4 sm:px-6 py-3 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300 w-full sm:w-auto"
                  data-testid="button-copy-contract"
                >
                  <span className="text-yellow-400 font-semibold">📋 Copy</span>
                </button>
              </div>
            </div>
            
            {/* Documentation */}
            <div className="text-center">
              <div className="mb-4">
                <span className="text-gray-400">📄 Documentation</span>
              </div>
              <button 
                onClick={() => alert('Whitepaper download will be available soon!')}
                className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 text-black rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all duration-300 shadow-lg"
                data-testid="button-download-whitepaper"
              >
                📄 Download Whitepaper
              </button>
            </div>
          </div>

          {/* Staking Features */}
          <div id="staking" className="mb-12">
            <h3 className="text-xl font-bold text-yellow-400 mb-6">Staking Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-4xl mb-3">💰</div>
                <h4 className="text-lg font-bold text-white mb-2">High APY</h4>
                <p className="text-gray-400 text-sm">Up to 250% APY for long-term staking</p>
              </div>
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-4xl mb-3">🔒</div>
                <h4 className="text-lg font-bold text-white mb-2">Flexible Periods</h4>
                <p className="text-gray-400 text-sm">1 month to 1 year staking options</p>
              </div>
              <div className="glass-effect rounded-xl p-6 text-center border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
                <div className="text-4xl mb-3">⚡</div>
                <h4 className="text-lg font-bold text-white mb-2">Instant Rewards</h4>
                <p className="text-gray-400 text-sm">Daily reward distribution</p>
              </div>
            </div>
          </div>

          {/* Roadmap */}
          <div className="mb-12">
            <h3 className="text-xl font-bold text-yellow-400 mb-6">🗺️ Roadmap</h3>
            <p className="text-gray-400 text-center mb-8">Our journey to revolutionize the memes ecosystem</p>
            
            <div className="space-y-6">
              {/* Q1 2025 */}
              <div className="glass-effect rounded-xl p-6 border border-yellow-400/20 bg-gradient-to-r from-yellow-400/5 to-amber-400/5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">🎉</span>
                  <div>
                    <h4 className="text-lg font-bold text-white">Q1 2025 - Platform Launch</h4>
                    <span className="text-yellow-400 text-sm font-medium">✅ COMPLETED</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  <div className="text-gray-300">🎁 Airdrop system launch</div>
                  <div className="text-gray-300">📱 Social media integration</div>
                  <div className="text-gray-300">📧 Email verification</div>
                  <div className="text-gray-300">👥 Referral program</div>
                  <div className="text-gray-300">📊 Community dashboard</div>
                  <div className="text-gray-300">🔗 Token contract deploy</div>
                </div>
              </div>

              {/* Q2 2025 */}
              <div className="glass-effect rounded-xl p-6 border border-yellow-400/20 bg-gradient-to-r from-yellow-400/5 to-orange-400/5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">⚡</span>
                  <div>
                    <h4 className="text-lg font-bold text-white">Q2 2025 - Enhanced Features</h4>
                    <span className="text-yellow-400 text-sm font-medium">🔄 IN PROGRESS</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  <div className="text-gray-300">🎯 Advanced staking pools</div>
                  <div className="text-gray-300">🏆 Multi-tier rewards</div>
                  <div className="text-gray-300">📱 Mobile app</div>
                  <div className="text-gray-300">🤝 Partnership integrations</div>
                  <div className="text-gray-300">🔒 Enhanced security</div>
                  <div className="text-gray-300">🛠️ Developer API</div>
                </div>
              </div>

              {/* Q3 2025 */}
              <div className="glass-effect rounded-xl p-6 border border-yellow-400/20 bg-gradient-to-r from-yellow-400/5 to-amber-400/5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">🚀</span>
                  <div>
                    <h4 className="text-lg font-bold text-white">Q3 2025 - Ecosystem Expansion</h4>
                    <span className="text-yellow-400 text-sm font-medium">🔮 UPCOMING</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  <div className="text-gray-300">🎨 NFT marketplace</div>
                  <div className="text-gray-300">🎮 Play-to-earn games</div>
                  <div className="text-gray-300">🌐 Cross-chain integration</div>
                  <div className="text-gray-300">🗳️ DAO governance</div>
                  <div className="text-gray-300">🚜 DeFi yield farming</div>
                  <div className="text-gray-300">🏆 Community tournaments</div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-8">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Overall Progress</span>
                <span>40%</span>
              </div>
              <div className="w-full bg-gray-800/50 rounded-full h-3 border border-yellow-400/30">
                <div className="bg-gradient-to-r from-yellow-400 to-amber-400 h-3 rounded-full w-2/5"></div>
              </div>
              <p className="text-gray-400 text-center text-sm mt-2">
                Revolutionizing the memes ecosystem, one milestone at a time
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="glass-effect rounded-2xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-white">Frequently Asked Questions</h2>
          <p className="text-gray-400 text-center mb-8">Everything you need to know about MemeStake</p>
          
          <div className="max-w-4xl mx-auto space-y-4">
            {[
              {
                q: "What is MemeStake?",
                a: "MemeStake is a revolutionary platform that combines meme culture with decentralized finance, offering users the opportunity to stake meme coins, participate in airdrops, and earn rewards through community engagement."
              },
              {
                q: "How do I earn rewards?",
                a: "You can earn rewards by completing social media tasks, referring friends to the platform, staking MEMES tokens in our pools, and participating in community events and tournaments."
              },
              {
                q: "Is my investment safe?",
                a: "Yes! MemeStake uses audited smart contracts, follows security best practices, and has been reviewed by leading blockchain security firms. Your funds are protected by industry-standard security measures."
              },
              {
                q: "When can I withdraw my tokens?",
                a: "Airdrop tokens can be claimed immediately after completing all requirements. Staking rewards follow the lock-up periods you choose (1 month to 1 year) and can be withdrawn after the period ends."
              },
              {
                q: "What are the tokenomics?",
                a: "MEMES has a fixed supply of 1 billion tokens: 50% for public sale & airdrops, 30% for staking rewards, 20% for team & development (24-month vesting), and 10% for marketing & partnerships."
              },
              {
                q: "How does staking work?",
                a: "Simply connect your wallet, choose a staking pool, select your lock-up period (1 month to 1 year), and deposit your MEMES tokens. Rewards are distributed daily based on your stake and chosen period."
              }
            ].map((faq, index) => (
              <div key={index} className="border border-gray-500/20 rounded-xl bg-slate-800/30" data-testid={`faq-${index}`}>
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-400/5 transition-colors duration-200 rounded-xl"
                  data-testid={`button-faq-${index}`}
                >
                  <span className="font-medium text-white">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expandedFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {expandedFaq === index && (
                  <div className="px-4 pb-4">
                    <p className="text-gray-300 text-sm leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Still need help */}
          <div className="text-center">
            <h4 className="text-lg font-bold text-white mb-2">💬 Still need help?</h4>
            <p className="text-gray-400 mb-4">Our community team is here to help you get started with MemeStake</p>
            <a 
              href="https://t.me/memestake_group"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-gradient-to-r from-yellow-500 to-amber-500 text-black rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all duration-300"
              data-testid="button-contact-support"
            >
              💬 Join Telegram Group
            </a>
          </div>
        </section>

        {/* About & Community Section */}
        <section id="about" className="glass-effect rounded-2xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">About MemeStake</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-yellow-400">🚀 Our Mission</h3>
              <p className="text-gray-300 leading-relaxed">
                MemeStake is revolutionizing the meme coin ecosystem by combining <span className="text-yellow-400 font-semibold">decentralized airdrops</span> with innovative staking mechanisms. We deliver tokens <span className="text-yellow-400 font-semibold">direct in your wallet</span> while building the strongest meme community in crypto.
              </p>
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-yellow-400">💎 Why Choose Us?</h3>
              <ul className="text-gray-300 space-y-2">
                <li className="flex items-center gap-2">✅ True decentralized rewards system</li>
                <li className="flex items-center gap-2">✅ Community-driven governance</li>
                <li className="flex items-center gap-2">✅ High-yield staking opportunities</li>
                <li className="flex items-center gap-2">✅ Transparent tokenomics</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Community Section */}
        <section id="community" className="glass-effect rounded-2xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Join Our Community</h2>
          <div className="text-center space-y-6">
            <p className="text-gray-300 text-lg max-w-3xl mx-auto">
              Connect with <span className="text-yellow-400 font-bold">47,000+ members</span> in our vibrant community! Get real-time updates, share strategies, and never miss an opportunity.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <a 
                href="https://t.me/memestake_group"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center p-6 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
              >
                <SiTelegram className="w-8 h-8 text-yellow-400 mb-2" />
                <span className="text-white font-semibold">Telegram Group</span>
                <span className="text-gray-400 text-sm">Chat & Discussion</span>
              </a>
              <a 
                href="https://t.me/memestake_official"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center p-6 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
              >
                <SiTelegram className="w-8 h-8 text-yellow-400 mb-2" />
                <span className="text-white font-semibold">Official Channel</span>
                <span className="text-gray-400 text-sm">News & Updates</span>
              </a>
              <a 
                href="https://twitter.com/memestake_official"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center p-6 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
              >
                <SiX className="w-8 h-8 text-yellow-400 mb-2" />
                <span className="text-white font-semibold">Twitter/X</span>
                <span className="text-gray-400 text-sm">Follow Updates</span>
              </a>
            </div>
          </div>
        </section>


        {/* Footer */}
        <footer className="glass-effect rounded-2xl p-8 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5 mt-12">
          <div className="max-w-6xl mx-auto">
            {/* Main Footer Content */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-8">
              
              {/* MemeStake Info */}
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-amber-400 rounded-full flex items-center justify-center">
                    <span className="text-black font-bold text-sm">M</span>
                  </div>
                  <h3 className="text-xl font-bold text-yellow-400">MemeStake</h3>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  The ultimate meme coin staking platform combining DeFi innovation with community-driven rewards. 
                  Stake, earn, and grow with the future of decentralized meme culture.
                </p>
                
                {/* Social Media Icons */}
                <div className="flex items-center gap-4">
                  <a 
                    href="https://t.me/memestake_official" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300"
                    data-testid="footer-telegram"
                  >
                    <SiTelegram className="w-5 h-5 text-black" />
                  </a>
                  <a 
                    href="https://twitter.com/memestake_official" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300"
                    data-testid="footer-twitter"
                  >
                    <SiX className="w-5 h-5 text-black" />
                  </a>
                  <a 
                    href="https://youtube.com/@memestake_official" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300"
                    data-testid="footer-youtube"
                  >
                    <SiYoutube className="w-5 h-5 text-black" />
                  </a>
                  <a 
                    href="https://medium.com/@memestake" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300"
                    data-testid="footer-medium"
                  >
                    <span className="text-black font-bold text-sm">M</span>
                  </a>
                </div>
              </div>
              
              {/* Quick Links */}
              <div>
                <h4 className="text-white font-semibold mb-4">Platform</h4>
                <div className="space-y-2">
                  <a href="#about" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">About</a>
                  <a href="#staking" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">Staking</a>
                  <a href="#roadmap" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">Roadmap</a>
                  <button 
                    onClick={() => alert('Whitepaper download will be available soon!')}
                    className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm text-left"
                  >
                    Whitepaper
                  </button>
                </div>
              </div>
              
              {/* Resources */}
              <div>
                <h4 className="text-white font-semibold mb-4">Resources</h4>
                <div className="space-y-2">
                  <a href="#faq" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">FAQ</a>
                  <a href="https://t.me/memestake_official" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">Support</a>
                  <a href="#tokenomics" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">Tokenomics</a>
                  <a href="#community" className="block text-gray-400 hover:text-yellow-400 transition-colors text-sm">Community</a>
                </div>
              </div>
            </div>
            
            {/* Bottom Bar */}
            <div className="border-t border-gray-700/30 pt-6 flex flex-col md:flex-row justify-between items-center">
              <p className="text-gray-400 text-sm">© 2025 MemeStake. All rights reserved.</p>
              <div className="flex items-center gap-6 mt-4 md:mt-0">
                <button onClick={downloadPrivacyPolicy} className="text-gray-400 hover:text-yellow-400 transition-colors text-sm text-left">Privacy Policy</button>
                <button onClick={downloadTermsOfService} className="text-gray-400 hover:text-yellow-400 transition-colors text-sm text-left">Terms of Service</button>
              </div>
            </div>
          </div>
        </footer>

        {/* Share Modal */}
        {showShareModal && (
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setShowShareModal(false);
              }
            }}
          >
            <div className="bg-gradient-to-br from-black to-gray-900 border border-yellow-400/20 rounded-2xl p-4 sm:p-6 w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto my-4">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Share & Earn Rewards</h3>
                <button 
                  onClick={() => setShowShareModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-500/20 hover:bg-red-500/30 border border-gray-400/30 hover:border-red-400/50 text-gray-400 hover:text-red-300 transition-all duration-300 group"
                  data-testid="button-close-share"
                >
                  <svg className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="p-6 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-400/30 rounded-xl">
                  <p className="text-yellow-400 text-sm font-medium mb-4 text-center">✨ Share this exclusive invitation:</p>
                  <div className="space-y-3 text-center">
                    <div className="text-yellow-400 text-xl font-bold">
                      👋 Hello! You are INVITED!
                    </div>
                    <div className="text-white text-lg font-semibold">
                      Join MemeStake - The ULTIMATE Opportunity!
                    </div>
                    <div className="text-yellow-300 text-base font-medium">
                      💰 Get <span className="text-yellow-400 font-bold text-lg">500 FREE</span> MEMES tokens from our <span className="text-yellow-400 font-bold">DECENTRALIZED AIRDROP</span>
                    </div>
                    <div className="text-yellow-300 text-sm font-medium">
                      🔒 Tokens sent <span className="text-yellow-400 font-bold">DIRECT IN YOUR WALLET</span>
                    </div>
                    <div className="text-yellow-300 text-sm font-medium italic">
                      🚀 Have you missed meme opportunities before?
                    </div>
                    <div className="text-yellow-300 text-base font-bold">
                      Don't wait - IT'S YOUR OPPORTUNITY!
                    </div>
                    <div className="text-gray-300 text-sm">
                      🎯 Complete simple social tasks to claim your referral tokens<br/>
                      📈 Stake, earn, and grow with the future of DeFi<br/>
                      👥 Join 47K+ community members worldwide
                    </div>
                    <div className="mt-4 p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-lg space-y-3">
                      <div>
                        <div className="text-yellow-300 text-sm font-medium mb-2">📎 Your referral link:</div>
                        <div className="flex gap-2">
                          <div className="flex-1 text-yellow-400 text-sm font-mono break-all bg-black/30 p-2 rounded border border-yellow-400/30">{referralLink}</div>
                          <button 
                            onClick={() => window.open(referralLink, '_blank')}
                            className="px-3 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black text-xs font-bold rounded transition-all duration-300"
                            data-testid="button-join-referral"
                          >
                            Join Now
                          </button>
                        </div>
                      </div>
                      <div>
                        <div className="text-yellow-300 text-sm font-medium mb-2">📱 Telegram group:</div>
                        <div className="flex gap-2">
                          <div className="flex-1 text-yellow-400 text-sm font-mono break-all bg-black/30 p-2 rounded border border-yellow-400/30">https://t.me/memestake_group</div>
                          <button 
                            onClick={() => window.open('https://t.me/memestake_group', '_blank')}
                            className="px-3 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-black text-xs font-bold rounded transition-all duration-300"
                            data-testid="button-join-telegram"
                          >
                            Join Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                <button 
                  onClick={() => {
                    const message = encodeURIComponent(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity!\n💰 Get 500 FREE MEMES tokens in our exclusive airdrop\n🚀 Have you missed meme opportunities before? Don't wait - it's your opportunity!\n🎯 Complete simple social tasks to claim your referral tokens\n📈 Stake, earn, and grow with the future of DeFi\n👥 Join 47K+ community members in our Telegram group\n\nDon't miss this opportunity! Use my referral link: ${referralLink}\nJoin our Telegram group: https://t.me/memestake_group`);
                    window.open(`https://wa.me/?text=${message}`, '_blank');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <SiWhatsapp className="text-2xl sm:text-3xl mb-1 sm:mb-2 text-yellow-400" />
                  <div className="text-yellow-400 text-xs font-medium">WhatsApp</div>
                </button>

                <button 
                  onClick={() => {
                    const message = encodeURIComponent(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity!\n💰 Get 500 FREE MEMES tokens in our exclusive airdrop\n🚀 Have you missed meme opportunities before? Don't wait - it's your opportunity!\n🎯 Complete simple social tasks to claim your referral tokens\n📈 Stake, earn, and grow with the future of DeFi\n👥 Join 47K+ community members in our Telegram group\n\nDon't miss this opportunity! Use my referral link: ${referralLink}\nJoin our Telegram group: https://t.me/memestake_group`);
                    window.open(`https://t.me/share/url?url=${referralLink}&text=${message}`, '_blank');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <SiTelegram className="text-2xl sm:text-3xl mb-1 sm:mb-2 text-yellow-400" />
                  <div className="text-yellow-400 text-xs font-medium">Telegram</div>
                </button>

                <button 
                  onClick={() => {
                    const message = encodeURIComponent(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity! 💰 Get 500 FREE MEMES tokens! 🚀 Have you missed meme opportunities before? Don't wait - it's your opportunity! Use my referral link: ${referralLink} Join: https://t.me/memestake_group`);
                    window.open(`https://twitter.com/intent/tweet?text=${message}`, '_blank');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <SiX className="text-2xl sm:text-3xl mb-1 sm:mb-2 text-yellow-400" />
                  <div className="text-yellow-400 text-xs font-medium">Twitter</div>
                </button>

                <button 
                  onClick={() => {
                    const message = encodeURIComponent(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity! 💰 Get 500 FREE MEMES tokens! 🚀 Have you missed meme opportunities before? Don't wait - it's your opportunity! Use my referral link: ${referralLink} Join: https://t.me/memestake_group`);
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${referralLink}&quote=${message}`, '_blank');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <SiFacebook className="text-2xl sm:text-3xl mb-1 sm:mb-2 text-yellow-400" />
                  <div className="text-yellow-400 text-xs font-medium">Facebook</div>
                </button>

                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity!\n💰 Get 500 FREE MEMES tokens in our exclusive airdrop\n🚀 Have you missed meme opportunities before? Don't wait - it's your opportunity!\n🎯 Complete simple social tasks to claim your referral tokens\n📈 Stake, earn, and grow with the future of DeFi\n👥 Join 47K+ community members in our Telegram group\n\nDon't miss this opportunity! Use my referral link: ${referralLink}\nJoin our Telegram group: https://t.me/memestake_group`);
                    alert('Message copied to clipboard!');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">📋</div>
                  <div className="text-yellow-400 text-xs font-medium">Copy</div>
                </button>

                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`👋 Hello! You are invited to join MemeStake - The ultimate opportunity!\n💰 Get 500 FREE MEMES tokens! Use my referral link: ${referralLink}\nJoin: https://t.me/memestake_group`);
                    alert('Message copied for Instagram! Paste it in your Instagram story or post.');
                  }}
                  className="flex flex-col items-center p-3 sm:p-4 bg-yellow-500/20 border border-yellow-400/30 rounded-xl hover:bg-yellow-500/30 transition-all duration-300"
                >
                  <SiInstagram className="text-2xl sm:text-3xl mb-1 sm:mb-2 text-yellow-400" />
                  <div className="text-yellow-400 text-xs font-medium">Instagram</div>
                </button>
              </div>

              <div className="mt-6 p-3 bg-yellow-500/10 border border-yellow-400/30 rounded-xl">
                <p className="text-yellow-400 text-xs text-center">
                  💰 Earn bonus rewards for every friend who joins using your referral link!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}