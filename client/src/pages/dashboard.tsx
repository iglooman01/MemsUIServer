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
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 rounded-xl border border-cyan-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter your email"
                    />
                    <div className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 text-center">
                      <div className="text-cyan-400 font-semibold">📧 Sent</div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="flex-1 rounded-xl border border-cyan-400/30 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter OTP"
                    />
                    <div className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400/20 to-cyan-400/20 border border-emerald-400/30 text-center">
                      <div className="text-emerald-400 font-semibold">✅ Verified</div>
                    </div>
                  </div>
                  <p className="text-emerald-400 flex items-center gap-2">
                    ✅ Your email is verified successfully.
                  </p>
                </div>
              </div>

              {/* 2. Social Media Tasks */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-purple-400">2. Social Media Tasks</h3>
                
                {/* Important Note */}
                <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-yellow-400/10 to-orange-400/10 border border-yellow-400/30">
                  <p className="text-yellow-400 text-sm font-medium text-center flex items-center justify-center gap-2">
                    ⚠️ Complete all tasks to get airdrop tokens
                  </p>
                </div>
                
                {/* Single Line Layout - 4 Lines */}
                <div className="space-y-2">
                  {tasks.map((task) => {
                    const IconComponent = task.icon;
                    return (
                      <div key={task.id} className="relative group">
                        <div className={`glass-effect rounded-lg p-2 border transition-all duration-300 hover:scale-[1.01] ${
                          task.completed 
                            ? 'border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 to-green-400/10' 
                            : 'border-gray-400/30 bg-gradient-to-r from-gray-400/5 to-slate-400/5 hover:border-purple-400/40'
                        }`}>
                          
                          <div className="flex items-center gap-3">
                            {/* Icon */}
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              task.completed 
                                ? 'bg-emerald-400/20 border border-emerald-400/30' 
                                : 'bg-purple-400/10 border border-gray-400/20'
                            }`}>
                              <IconComponent className={`w-4 h-4 ${
                                task.completed ? 'text-emerald-400' : 'text-purple-400'
                              }`} />
                            </div>
                            
                            {/* Task Name */}
                            <div className="flex-1">
                              <div className="text-white text-sm font-medium">
                                {task.name}
                              </div>
                            </div>
                            
                            {/* Status */}
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                              task.completed 
                                ? 'bg-emerald-400/20 text-emerald-400' 
                                : 'bg-gray-400/20 text-gray-400'
                            }`}>
                              {task.completed ? 'Done' : 'Pending'}
                            </div>
                            
                            {/* Checkmark */}
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                              task.completed 
                                ? 'bg-emerald-400 text-black' 
                                : 'bg-gray-400/30 text-gray-400'
                            }`}>
                              {task.completed ? '✓' : '○'}
                            </div>
                          </div>
                          
                          {/* Hover Effect */}
                          <div className={`absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
                            task.completed 
                              ? 'bg-gradient-to-r from-emerald-400/5 to-green-400/5' 
                              : 'bg-gradient-to-r from-purple-400/5 to-pink-400/5'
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
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-8">
              
              {/* 3. Referral System */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-emerald-400">3. Invite & Earn</h3>
                <div className="space-y-3">
                  {/* Referral Link */}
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
                      <div className="text-emerald-400 font-semibold">📋 Copy</div>
                    </button>
                  </div>
                  
                  {/* Share text for social media */}
                  <div className="flex gap-3">
                    <textarea
                      value="🚀 Join the MemeStake airdrop! Get free MEMES tokens by completing simple tasks. Limited time offer! https://memestake.com?ref=ABC123 #MemeStake #Airdrop #DeFi"
                      readOnly
                      rows={3}
                      className="flex-1 rounded-xl border border-emerald-400/30 bg-black/30 px-4 py-3 text-white text-sm resize-none focus:outline-none focus:border-emerald-400"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText('🚀 Join the MemeStake airdrop! Get free MEMES tokens by completing simple tasks. Limited time offer! https://memestake.com?ref=ABC123 #MemeStake #Airdrop #DeFi');
                        alert('Share text copied!');
                      }}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 hover:bg-emerald-400/30 transition-all duration-300"
                    >
                      <div className="text-emerald-400 font-semibold">📋 Copy</div>
                    </button>
                  </div>

                  {/* Referral Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-400/10 to-green-400/10 border border-emerald-400/20 text-center">
                      <div className="text-2xl font-bold text-emerald-400">12</div>
                      <div className="text-xs text-gray-400">Referrals</div>
                    </div>
                    <div className="p-3 rounded-xl bg-gradient-to-r from-purple-400/10 to-pink-400/10 border border-purple-400/20 text-center">
                      <div className="text-2xl font-bold text-purple-400">+240</div>
                      <div className="text-xs text-gray-400">Bonus Tokens</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Claim Airdrop */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-orange-400">4. Claim Airdrop</h3>
                
                {/* Requirements Check */}
                <div className="mb-4 space-y-2">
                  <div className={`flex items-center gap-2 text-sm ${emailVerified ? 'text-emerald-400' : 'text-gray-400'}`}>
                    {emailVerified ? '✅' : '⏳'} Email verified
                  </div>
                  <div className={`flex items-center gap-2 text-sm ${allTasksCompleted ? 'text-emerald-400' : 'text-gray-400'}`}>
                    {allTasksCompleted ? '✅' : '⏳'} All tasks completed
                  </div>
                </div>
                
                {/* Claim Button */}
                <button
                  onClick={handleClaimAirdrop}
                  disabled={!isEligible || airdropClaimed}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                    isEligible && !airdropClaimed
                      ? 'bg-gradient-to-r from-orange-400 to-red-400 hover:from-orange-500 hover:to-red-500 text-white shadow-lg hover:shadow-orange-400/25'
                      : airdropClaimed
                        ? 'bg-gradient-to-r from-emerald-400/20 to-green-400/20 border border-emerald-400/30 text-emerald-400'
                        : 'bg-gray-400/20 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {airdropClaimed ? '✅ Airdrop Claimed!' : isEligible ? '🎁 Claim Your Airdrop' : '🔒 Complete Requirements First'}
                </button>
                
                {airdropClaimed && (
                  <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-emerald-400/10 to-green-400/10 border border-emerald-400/30">
                    <p className="text-emerald-400 text-sm text-center font-medium">
                      🎉 Congratulations! Your MEMES tokens have been sent to your wallet.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. COMMUNITY STATS */}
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
            <h2 className="text-2xl font-bold text-center mb-8 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              📊 Community Stats
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Total Live Holders */}
              <div className="glass-effect rounded-xl p-6 text-center border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <div className="text-3xl font-bold text-purple-400 mb-2">
                  {airdropTotal.toLocaleString()}
                </div>
                <div className="text-gray-300 text-sm">Total Live Holders</div>
                <div className="mt-2 flex items-center justify-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-xs">+{Math.floor(Math.random() * 10) + 1} Live</span>
                </div>
              </div>

              {/* Total Rewards Distributed */}
              <div className="glass-effect rounded-xl p-6 text-center border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <div className="text-3xl font-bold text-emerald-400 mb-2">
                  $2.1M
                </div>
                <div className="text-gray-300 text-sm">Rewards Distributed</div>
                <div className="mt-2">
                  <span className="text-emerald-400 text-xs">+12.5% Today</span>
                </div>
              </div>

              {/* Community Members */}
              <div className="glass-effect rounded-xl p-6 text-center border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <div className="text-3xl font-bold text-cyan-400 mb-2">
                  128.7K
                </div>
                <div className="text-gray-300 text-sm">Community Members</div>
                <div className="mt-2">
                  <span className="text-cyan-400 text-xs">Growing Fast! 🚀</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex justify-center items-center gap-6 mt-8 pt-6 border-t border-gray-400/20">
              <a href="#" className="text-[#229ED9] hover:text-cyan-400 transition-colors duration-300 text-2xl">
                <SiTelegram />
              </a>
              <a href="#" className="text-white hover:text-gray-300 transition-colors duration-300 text-2xl">
                <SiX />
              </a>
              <a href="#" className="text-[#FF0000] hover:text-red-400 transition-colors duration-300 text-2xl">
                <SiYoutube />
              </a>
              <a href="#" className="text-[#7289DA] hover:text-indigo-400 transition-colors duration-300 text-2xl">
                <SiDiscord />
              </a>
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