import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [airdropClaimed, setAirdropClaimed] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: "📱", completed: false, url: "#" },
    { id: 2, name: "Join Telegram Channel", icon: "📢", completed: false, url: "#" },
    { id: 3, name: "Follow on Twitter/X", icon: "🐦", completed: false, url: "#" },
    { id: 4, name: "Subscribe YouTube", icon: "📺", completed: false, url: "#" }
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
            {countdown.days} Days : {countdown.hours} Hrs : {countdown.seconds} Sec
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
                <h3 className="text-xl font-semibold mb-6 text-purple-400">2. Social Media Tasks</h3>
                
                {/* Important Note */}
                <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-yellow-400/15 to-orange-400/15 border border-yellow-400/40 backdrop-blur-sm">
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-yellow-400/20 flex items-center justify-center">
                      <span className="text-yellow-400 text-lg">⚠️</span>
                    </div>
                    <p className="text-yellow-300 font-semibold">Complete all tasks to get airdrop tokens</p>
                  </div>
                </div>
                
                {/* Beautiful Task Cards */}
                <div className="space-y-4">
                  {tasks.map((task, index) => (
                    <div key={task.id} className="relative group">
                      <div className={`glass-effect rounded-2xl p-5 border transition-all duration-300 hover:scale-[1.02] ${
                        task.completed 
                          ? 'border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 to-green-400/10 shadow-lg shadow-emerald-400/20' 
                          : 'border-gray-400/30 bg-gradient-to-r from-gray-400/5 to-slate-400/5 hover:border-purple-400/40'
                      }`}>
                        
                        <div className="flex items-center gap-4">
                          {/* Task Number */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                            task.completed ? 'bg-emerald-400/20 text-emerald-400' : 'bg-gray-400/20 text-gray-400'
                          }`}>
                            {index + 1}
                          </div>
                          
                          {/* Icon */}
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${
                            task.completed 
                              ? 'bg-gradient-to-br from-emerald-400/20 to-green-400/20 border border-emerald-400/30' 
                              : 'bg-gradient-to-br from-purple-400/10 to-pink-400/10 border border-gray-400/20'
                          }`}>
                            {task.icon}
                          </div>
                          
                          {/* Task Details */}
                          <div className="flex-1">
                            <h4 className="text-white font-semibold text-lg mb-1">
                              {task.name}
                            </h4>
                            <p className={`text-sm ${
                              task.completed ? 'text-emerald-400' : 'text-gray-400'
                            }`}>
                              {task.completed ? 'Task completed successfully' : 'Click to complete this task'}
                            </p>
                          </div>
                          
                          {/* Status */}
                          <div className="flex flex-col items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              task.completed 
                                ? 'bg-emerald-400 text-black' 
                                : 'bg-gray-400/30 text-gray-400 border-2 border-dashed border-gray-400/50'
                            }`}>
                              {task.completed ? '✓' : '○'}
                            </div>
                            <span className={`text-xs font-medium ${
                              task.completed ? 'text-emerald-400' : 'text-gray-400'
                            }`}>
                              {task.completed ? 'Done' : 'Pending'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="mt-4">
                          <div className="w-full h-2 bg-gray-600/30 rounded-full overflow-hidden">
                            <div className={`h-full transition-all duration-500 ${
                              task.completed 
                                ? 'w-full bg-gradient-to-r from-emerald-400 to-green-400' 
                                : 'w-0 bg-gray-400/50'
                            }`}></div>
                          </div>
                        </div>
                        
                        {/* Hover Glow Effect */}
                        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none ${
                          task.completed 
                            ? 'bg-gradient-to-r from-emerald-400/5 to-green-400/5' 
                            : 'bg-gradient-to-r from-purple-400/5 to-pink-400/5'
                        }`}></div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Task Summary */}
                <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-purple-400/10 to-cyan-400/10 border border-purple-400/20">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Progress:</span>
                    <div className="flex items-center gap-3">
                      <div className="text-purple-400 font-bold">
                        {tasks.filter(t => t.completed).length}/{tasks.length} Completed
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        allTasksCompleted 
                          ? 'bg-emerald-400/20 text-emerald-400 border border-emerald-400/30' 
                          : 'bg-orange-400/20 text-orange-400 border border-orange-400/30'
                      }`}>
                        {allTasksCompleted ? 'All Done!' : 'In Progress'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Your Airdrop Status */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-emerald-400">3. Your Airdrop Status</h3>
                <div className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 text-center">
                  <div className="text-white text-lg font-bold">✅ Airdrop Completed</div>
                </div>
                <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <p className="text-emerald-400 font-medium">
                    🎉 Congratulations! Your Airdrop Tokens: 500
                  </p>
                </div>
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
                          alert("Referral link copied!");
                        }}
                        className="px-4 py-2 bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/30 rounded-lg text-emerald-400 text-sm font-medium transition-colors"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-6">
              
              {/* My Wallet */}
              <div className="glass-effect rounded-xl p-6 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <h4 className="text-lg font-semibold mb-4 text-cyan-400">My Wallet</h4>
                <div className="text-gray-300 mb-4">0x1234...abcd</div>
                <div className="flex gap-2 text-2xl mb-4">🚀 💎 🎯 🔥</div>
                <div className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400/20 to-emerald-400/20 border border-emerald-400/30 text-center">
                  <div className="text-white font-semibold">💰 Wallet Connected</div>
                </div>
              </div>

              {/* Token Details */}
              <div className="glass-effect rounded-2xl p-8 border border-purple-400/30 bg-gradient-to-br from-purple-400/10 to-pink-400/10 hover:border-purple-400/50 transition-all duration-300 group relative overflow-hidden">
                <h4 className="text-xl font-bold mb-6 text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Token Details</h4>
                
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/5 to-pink-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 text-center">
                  <div className="mb-6">
                    <div className="text-5xl mb-4 animate-bounce">🎁</div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl p-6 border border-purple-400/30">
                    <p className="text-lg font-semibold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
                      Invite your friends and get extra tokens
                    </p>
                    
                    <div className="mt-4 flex justify-center">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping"></div>
                        <div className="w-2 h-2 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <div className="w-20 h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full mx-auto opacity-60"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. MIDDLE ROW - Three cards */}
        <section className="grid md:grid-cols-2 gap-6">
          
          {/* Total Users */}
          <div className="glass-effect rounded-xl p-6 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
            <h4 className="text-lg font-semibold mb-2 text-cyan-400">Total Users</h4>
            <div className="text-gray-400 mb-2">Meme Airdrop</div>
            <div className="text-4xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text">25,347</div>
          </div>

          {/* Meme Airdrop - Total Distribution */}
          <div className="glass-effect rounded-xl p-6 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
            <h4 className="text-lg font-semibold mb-2 text-emerald-400">Meme Airdrop</h4>
            <div className="text-gray-400 mb-2">Total Airdrop Distribution</div>
            <div className="text-4xl font-bold text-transparent bg-gradient-to-r from-emerald-400 to-green-400 bg-clip-text animate-pulse">
              {airdropTotal.toLocaleString()}
            </div>
          </div>
        </section>


        {/* 7. COMMUNITY */}
        <section className="glass-effect rounded-2xl p-8 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-purple-400">Community</h2>
          
          {/* Total Airdrop Distribution Counter */}
          <div className="text-center mb-8">
            <div className="text-6xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text animate-pulse">
              {airdropTotal.toLocaleString()}
            </div>
            <div className="text-gray-400 mt-2">Total Airdrop Distribution</div>
            <div className="text-xs text-gray-500 mt-1">✨ Updates every 5 seconds</div>
          </div>

        </section>

        {/* Social Links */}
        <section className="glass-effect rounded-2xl p-8 text-center border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="flex justify-center gap-4 text-2xl">
            <a href="#" className="hover:scale-110 transition-transform">📱</a>
            <a href="#" className="hover:scale-110 transition-transform">🐦</a>
            <a href="#" className="hover:scale-110 transition-transform">📺</a>
            <a href="#" className="hover:scale-110 transition-transform">🎮</a>
          </div>
        </section>

        {/* Additional Details Section - All Information Visible */}
        <section className="glass-effect rounded-2xl p-8 mt-6 border border-gray-400/20 bg-gradient-to-br from-gray-400/5 to-slate-400/5">
          <h2 className="text-2xl font-bold text-center mb-8 text-gradient bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Complete Platform Details</h2>
          
          {/* Tokenomics */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-cyan-400">Tokenomics</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-effect rounded-xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <div className="text-3xl font-bold text-cyan-400 mb-2">1B</div>
                <div className="text-gray-300">Total Supply</div>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <div className="text-3xl font-bold text-emerald-400 mb-2">50%</div>
                <div className="text-gray-300">Public Sale</div>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <div className="text-3xl font-bold text-purple-400 mb-2">30%</div>
                <div className="text-gray-300">Staking Rewards</div>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-orange-400/20 bg-gradient-to-br from-orange-400/5 to-red-400/5">
                <div className="text-3xl font-bold text-orange-400 mb-2">20%</div>
                <div className="text-gray-300">Team & Dev</div>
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
            <h3 className="text-xl font-semibold mb-4 text-emerald-400">Platform Features</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-effect rounded-xl p-6 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <h4 className="font-semibold mb-3 text-cyan-400">🎮 Gaming Integration</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li>• Play-to-earn meme games</li>
                  <li>• NFT rewards for top players</li>
                  <li>• Weekly tournaments</li>
                  <li>• Community challenges</li>
                </ul>
              </div>
              <div className="glass-effect rounded-xl p-6 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <h4 className="font-semibold mb-3 text-emerald-400">💎 NFT Ecosystem</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li>• Exclusive meme NFT collection</li>
                  <li>• Staking bonus for NFT holders</li>
                  <li>• Cross-platform utilities</li>
                  <li>• Community governance rights</li>
                </ul>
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
                <button className="px-8 py-4 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-xl font-semibold text-black hover:opacity-90 transition-all duration-200 text-lg shadow-lg hover:shadow-cyan-400/25">
                  Contact Support
                </button>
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