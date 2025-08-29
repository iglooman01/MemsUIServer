import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { SiTelegram, SiX, SiYoutube, SiDiscord } from "react-icons/si";
import communityBg from '@/assets/community-bg.png';

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [airdropClaimed, setAirdropClaimed] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: SiTelegram, completed: false, url: "#" },
    { id: 2, name: "Join Telegram Channel", icon: SiTelegram, completed: false, url: "#" },
    { id: 3, name: "Follow on Twitter/X", icon: SiX, completed: false, url: "#" },
    { id: 4, name: "Subscribe YouTube", icon: SiYoutube, completed: false, url: "#" }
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

  const handleGetOtp = () => {
    alert("OTP sent to your email!");
  };

  const handleSubmitOtp = () => {
    setEmailVerified(true);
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

  const handleClaimAirdrop = () => {
    if (isEligible) {
      setAirdropClaimed(true);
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
              🚀 MemeStake airdrop is live! • Join now to get exclusive tokens • Limited time offer • Don't miss out!
            </div>
          </div>
        </section>

        {/* Main Airdrop Section */}
        <section className="glass-effect rounded-2xl p-8 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-cyan-400/5">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-3">
              Claim Your MEMES Airdrop
            </h1>
            <p className="text-gray-400">
              Complete the verification steps below to claim your exclusive MEMES tokens and join our growing community.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* LEFT COLUMN */}
            <div className="space-y-8">
              
              {/* Email Verification */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-cyan-400">Email Verification</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 rounded-xl border border-cyan-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter your email"
                    />
                    <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 text-center hover:bg-cyan-400/30 transition-all duration-300">
                      <div className="text-cyan-400 font-semibold">📧 Send OTP</div>
                    </button>
                    <button 
                      onClick={() => setEmailVerified(true)}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 text-center hover:bg-emerald-400/30 transition-all duration-300"
                    >
                      <div className="text-emerald-400 font-semibold">🚀 Skip for Testing</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. Social Media Tasks */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-purple-400">2. Social Media Tasks</h3>
                
                {!emailVerified ? (
                  <div className="mb-4 p-6 rounded-xl bg-gradient-to-r from-yellow-400/10 to-orange-400/10 border border-yellow-400/30 text-center">
                    <p className="text-yellow-400 text-lg font-medium flex items-center justify-center gap-2">
                      🔒 Verify your email first to unlock tasks
                    </p>
                  </div>
                ) : null}
                
                {/* Tasks */}
                <div className="space-y-3">
                  {tasks.map((task) => {
                    const IconComponent = task.icon;
                    const isLocked = !emailVerified;
                    return (
                      <div key={task.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-400/30 bg-gradient-to-r from-gray-400/5 to-slate-400/5">
                        <div className="flex items-center gap-3">
                          <IconComponent className={`w-5 h-5 ${isLocked ? 'text-gray-500' : 'text-purple-400'}`} />
                          <span className={`font-medium ${isLocked ? 'text-gray-500' : 'text-white'}`}>{task.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            isLocked ? 'bg-gray-500/20 text-gray-500' : 
                            task.completed ? 'bg-emerald-400/20 text-emerald-400' : 'bg-orange-400/20 text-orange-400'
                          }`}>
                            {isLocked ? 'Locked' : task.completed ? 'Done' : 'Pending'}
                          </span>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                            isLocked ? 'bg-gray-500/30 text-gray-500' :
                            task.completed ? 'bg-emerald-400 text-black' : 'bg-gray-400/30 text-gray-400'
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
                      ? 'bg-emerald-400/20 text-emerald-400' 
                      : 'bg-orange-400/20 text-orange-400'
                  }`}>
                    {emailVerified ? tasks.filter(t => t.completed).length : 0}/{tasks.length} Tasks
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-8">
              
              {/* 3. Your Airdrop Status */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-orange-400">3. Your Airdrop Status</h3>
                <div className="p-6 rounded-xl bg-gradient-to-r from-orange-400/10 to-red-400/10 border border-orange-400/30 text-center">
                  <p className="text-orange-400 font-medium">
                    Complete your social media tasks to claim your airdrop tokens
                  </p>
                </div>
              </div>

              {/* 4. Referral */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-emerald-400">4. Referral</h3>
                <div className="space-y-4">
                  {/* Referral Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-white text-sm mb-1">Your Referrals:</div>
                      <div className="text-2xl font-bold text-emerald-400">23</div>
                    </div>
                    <div className="text-center">
                      <div className="text-white text-sm mb-1">Your Referral Tokens:</div>
                      <div className="text-2xl font-bold text-emerald-400">1,150</div>
                    </div>
                  </div>
                  
                  <p className="text-gray-400 text-sm text-center">
                    Referral tokens will be claimed slot by slot after coin launching
                  </p>
                  
                  {/* Referral Link */}
                  <div>
                    <div className="text-white text-sm mb-2">Your Referral Link:</div>
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value="https://memestake.com?ref=ABC123"
                        readOnly
                        className="flex-1 rounded-xl border border-emerald-400/30 bg-black/30 px-4 py-3 text-white text-sm focus:outline-none focus:border-emerald-400"
                      />
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText('https://memestake.com?ref=ABC123');
                          alert('Referral link copied!');
                        }}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 hover:bg-emerald-400/30 transition-all duration-300"
                      >
                        <div className="text-emerald-400 font-semibold">Copy</div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MemeStake Community */}
        <section className="glass-effect rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-purple-400/5 relative overflow-hidden">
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
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              
              {/* Total Live Holders */}
              <div className="glass-effect rounded-xl p-6 text-center border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <div className="text-3xl font-bold text-purple-400 mb-2">
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-white font-semibold mb-1">Total Live Holders</div>
                <div className="text-gray-400 text-sm">Growing every second</div>
              </div>

              {/* Community Members */}
              <div className="glass-effect rounded-xl p-6 text-center border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <div className="text-3xl font-bold text-cyan-400 mb-2">
                  47K+
                </div>
                <div className="text-white font-semibold mb-1">Community Members</div>
                <div className="text-gray-400 text-sm">Active participants worldwide</div>
              </div>

              {/* MEMES Distributed */}
              <div className="glass-effect rounded-xl p-6 text-center border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <div className="text-3xl font-bold text-emerald-400 mb-2">
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-white font-semibold mb-1">MEMES Distributed</div>
                <div className="text-gray-400 text-sm">Rewarded to our community</div>
              </div>

              {/* Premium Support */}
              <div className="glass-effect rounded-xl p-6 text-center border border-orange-400/20 bg-gradient-to-br from-orange-400/5 to-red-400/5">
                <div className="text-3xl font-bold text-orange-400 mb-2">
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
                  href="https://t.me/memestake_official"
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-semibold hover:from-cyan-600 hover:to-blue-600 transition-all duration-300 shadow-lg hover:shadow-cyan-500/25"
                >
                  Join Our Community
                </a>
                <button className="px-8 py-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30 text-purple-400 rounded-xl font-semibold hover:bg-purple-500/30 transition-all duration-300">
                  Share & Earn Rewards
                </button>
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

        {/* 6. TOKEN CONTRACT */}
        <section className="glass-effect rounded-2xl p-6 border border-gray-400/20 bg-gradient-to-br from-gray-400/5 to-slate-400/5">
          <h2 className="text-xl font-semibold mb-4 text-white text-center">📋 Token Contract Address</h2>
          <div className="flex gap-3 justify-center">
            <div className="px-4 py-2 bg-slate-800/50 rounded-xl border border-gray-500/30 text-gray-300 text-sm font-mono">
              0xAbCdEf1234567890AbCdEf1234567890AbCdEf12
            </div>
            <button 
              onClick={handleCopyContract}
              className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl hover:bg-blue-500/30 transition-all duration-300"
            >
              <span className="text-blue-400 font-semibold">📋 Copy</span>
            </button>
          </div>
        </section>

        {/* 7. FAQ */}
        <section className="glass-effect rounded-2xl p-8 border border-gray-400/20 bg-gradient-to-br from-gray-400/5 to-slate-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-white">❓ Frequently Asked Questions</h2>
          
          <div className="max-w-4xl mx-auto space-y-4">
            {[
              {
                q: "How do I claim my MEMES airdrop?",
                a: "Complete all verification steps: verify your email, complete social media tasks, and then click the claim button. Make sure you have a compatible wallet connected."
              },
              {
                q: "When will I receive my tokens?",
                a: "Tokens are distributed immediately after claiming. If you don't see them in your wallet, make sure to add the token contract address to view your balance."
              },
              {
                q: "How many tokens can I get?",
                a: "Each user can claim 1,000 MEMES tokens plus referral bonuses. You get 20 extra tokens for each friend you successfully refer to the platform."
              },
              {
                q: "Is this airdrop legitimate?",
                a: "Yes! MemeStake is a verified project with a growing community. You can verify our token contract on blockchain explorers and join our official social channels for updates."
              }
            ].map((faq, index) => (
              <div key={index} className="border border-gray-500/20 rounded-xl bg-slate-800/30">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-400/5 transition-colors duration-200 rounded-xl"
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
        </section>
      </div>
    </div>
  );
}