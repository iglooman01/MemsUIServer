import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { SiTelegram, SiX, SiYoutube, SiDiscord, SiWhatsapp, SiFacebook, SiInstagram } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import communityBg from '@/assets/community-bg.png';

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoadingOtp, setIsLoadingOtp] = useState(false);
  const [isLoadingVerification, setIsLoadingVerification] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [airdropClaimed, setAirdropClaimed] = useState(false);
  const [holdersAnimating, setHoldersAnimating] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [referralCopied, setReferralCopied] = useState(false);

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

  // Animate holders count increase
  useEffect(() => {
    const interval = setInterval(() => {
      setAirdropTotal(prev => {
        const newTotal = prev + Math.floor(Math.random() * 5) + 1; // Increase by 1-5
        setHoldersAnimating(true);
        setTimeout(() => setHoldersAnimating(false), 800);
        return newTotal;
      });
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  // Airdrop total counter
  useEffect(() => {
    const counter = setInterval(() => {
      setAirdropTotal(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 5000);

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
      const response = await apiRequest("POST", "/api/auth/send-otp", { email }) as any;
      setOtpSent(true);
      setUserId(response.userId);
      alert("OTP sent to your email! Check your inbox.");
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
      await apiRequest("POST", "/api/auth/verify-otp", { email, otp });
      setEmailVerified(true);
      setOtpSent(false);
      alert("Email verified successfully!");
    } catch (error) {
      setVerificationError("Invalid OTP. Please try again.");
    } finally {
      setIsLoadingVerification(false);
    }
  };

  const handleTaskClick = (task: any) => {
    if (!emailVerified || task.completed) return;
    
    // Open the social media link
    window.open(task.url, '_blank');
    
    // Update task status to completed immediately after clicking link
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, completed: true } : t
    ));
  };

  const handleTaskComplete = async (taskId: number) => {
    // This function is no longer needed since tasks complete automatically on click
  };

  const handleCopyContract = () => {
    navigator.clipboard.writeText("0xAbCdEf1234567890AbCdEf1234567890AbCdEf12");
    alert("Contract address copied!");
  };

  const handleClaimAirdrop = async () => {
    if (!isEligible) return;
    
    setAirdropClaimed(true);
    alert("🎉 Congratulations! Your airdrop tokens have been claimed!");
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Airdrop Countdown */}
        <section className="modern-card elevation-1 text-center bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-center">
            <div>
              <div className="text-4xl font-bold text-yellow-400">{countdown.days}</div>
              <div className="text-gray-300">Days</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-yellow-400">{countdown.hours}</div>
              <div className="text-gray-300">Hours</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-yellow-400">{countdown.minutes}</div>
              <div className="text-gray-300">Minutes</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-yellow-400">{countdown.seconds}</div>
              <div className="text-gray-300">Seconds</div>
            </div>
          </div>
        </section>

        {/* News Bar */}
        {showInvitationBar && (
          <section className="modern-card elevation-1 bg-gradient-to-r from-yellow-600 to-amber-600 border border-yellow-500/30 relative">
            <div className="overflow-hidden whitespace-nowrap pr-10">
              <div className="animate-marquee inline-block text-white font-medium">
                🚀 MemeStake <span className="text-white font-black">DECENTRALIZED AIRDROP</span> is LIVE! Complete social tasks to claim exclusive MEMES tokens <span className="text-white font-black">DIRECT IN YOUR WALLET</span> • Invite friends for bonus rewards • Join our Telegram community for real-time updates
              </div>
            </div>
            <button 
              onClick={() => setShowInvitationBar(false)}
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full bg-black/20 hover:bg-red-600/20 border border-black/30 hover:border-red-500 text-black hover:text-red-600 transition-all duration-300"
              data-testid="button-close-invitation"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </section>
        )}

        {/* Additional components continue... */}
      </div>
    </div>
  );
}