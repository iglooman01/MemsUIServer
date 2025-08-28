import { useState, useEffect } from "react";

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(true);
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: "📱", completed: true, url: "#" },
    { id: 2, name: "Join Telegram Channel", icon: "📢", completed: true, url: "#" },
    { id: 3, name: "Follow on Twitter/X", icon: "🐦", completed: true, url: "#" },
    { id: 4, name: "Subscribe YouTube", icon: "📺", completed: true, url: "#" }
  ]);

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

  const allTasksCompleted = tasks.every(task => task.completed);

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
                <h3 className="text-xl font-semibold mb-4 text-purple-400">2. Social Media Tasks</h3>
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-4 rounded-xl border border-purple-400/20 bg-black/20">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{task.icon}</span>
                        <a href={task.url} className="text-white hover:text-cyan-400 transition-colors">
                          {task.name}
                        </a>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-medium border border-emerald-400/30">
                        Completed
                      </span>
                    </div>
                  ))}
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
              <div className="glass-effect rounded-xl p-6 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <h4 className="text-lg font-semibold mb-4 text-purple-400">Token Details</h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Token Name:</span>
                    <span>MemeStake</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ticker:</span>
                    <span>MEMES</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Chain:</span>
                    <span>BNB Smart Chain (BEP20)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Supply:</span>
                    <span>1,000,000,000</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Contract Address:</span>
                    <button
                      onClick={handleCopyContract}
                      className="px-2 py-1 rounded bg-purple-400/20 text-xs hover:bg-purple-400/30 border border-purple-400/30 text-purple-300"
                    >
                      Copy
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-4">
                  Invite your friends and get extra tokens
                </p>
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

          {/* Top 5 Referrals */}
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-center mb-4 text-cyan-400">Top 5 Referrals</h3>
            <div className="space-y-2">
              {[
                { rank: 1, address: "0xAbc...123", referrals: 847 },
                { rank: 2, address: "0xDef...456", referrals: 623 },
                { rank: 3, address: "0xGhi...789", referrals: 445 },
                { rank: 4, address: "0xJkl...012", referrals: 387 },
                { rank: 5, address: "0xMno...345", referrals: 291 }
              ].map((user) => (
                <div key={user.rank} className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-purple-400/20">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-full flex items-center justify-center text-black text-sm font-bold">
                      {user.rank}
                    </span>
                    <span className="font-mono text-sm">{user.address}</span>
                  </div>
                  <span className="text-cyan-400 font-semibold">{user.referrals}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. FOOTER */}
        <footer className="glass-effect rounded-2xl p-8 text-center border border-gray-500/20 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
          <div className="flex flex-wrap justify-center gap-6 mb-6">
            <a href="#about" className="text-gray-400 hover:text-cyan-400 transition-colors">About</a>
            <a href="#staking" className="text-gray-400 hover:text-cyan-400 transition-colors">Staking</a>
            <a href="#whitepaper" className="text-gray-400 hover:text-cyan-400 transition-colors">Whitepaper</a>
            <a href="#smart-contract" className="text-gray-400 hover:text-cyan-400 transition-colors">Smart Contract</a>
          </div>
          <div className="flex justify-center gap-4 text-2xl">
            <a href="#" className="hover:scale-110 transition-transform">📱</a>
            <a href="#" className="hover:scale-110 transition-transform">🐦</a>
            <a href="#" className="hover:scale-110 transition-transform">📺</a>
            <a href="#" className="hover:scale-110 transition-transform">🎮</a>
          </div>
        </footer>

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

          {/* Security & Audit */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-purple-400">Security & Audits</h3>
            <div className="glass-effect rounded-xl p-6 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🛡️</div>
                  <h4 className="font-semibold mb-2 text-cyan-400">Smart Contract Audited</h4>
                  <p className="text-gray-400 text-sm">Multiple security audits completed</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">🔐</div>
                  <h4 className="font-semibold mb-2 text-emerald-400">Multi-Sig Wallet</h4>
                  <p className="text-gray-400 text-sm">Enhanced security protocols</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl mb-2">📊</div>
                  <h4 className="font-semibold mb-2 text-purple-400">Transparent</h4>
                  <p className="text-gray-400 text-sm">All transactions on-chain</p>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 text-orange-400">Frequently Asked Questions</h3>
            <div className="space-y-4">
              <div className="glass-effect rounded-xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <h4 className="font-semibold mb-2 text-cyan-400">What is MemeStake?</h4>
                <p className="text-gray-300 text-sm">MemeStake is a decentralized platform that combines meme culture with DeFi staking mechanisms, offering sustainable rewards for community participation.</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <h4 className="font-semibold mb-2 text-emerald-400">How do I earn rewards?</h4>
                <p className="text-gray-300 text-sm">Stake your MEMES tokens, participate in social tasks, refer friends, and engage with our gaming ecosystem to earn various rewards.</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-purple-400/20 bg-gradient-to-br from-purple-400/5 to-pink-400/5">
                <h4 className="font-semibold mb-2 text-purple-400">Is my investment safe?</h4>
                <p className="text-gray-300 text-sm">Yes, our smart contracts are audited, we use multi-sig wallets, and all transactions are transparent on the blockchain.</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-orange-400/20 bg-gradient-to-br from-orange-400/5 to-red-400/5">
                <h4 className="font-semibold mb-2 text-orange-400">When can I withdraw my tokens?</h4>
                <p className="text-gray-300 text-sm">You can withdraw anytime after your chosen staking period ends. Early withdrawal may incur a small penalty fee.</p>
              </div>
            </div>
          </div>

          {/* Team & Contact */}
          <div>
            <h3 className="text-xl font-semibold mb-4 text-pink-400">Team & Contact</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-effect rounded-xl p-4 border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
                <h4 className="font-semibold mb-3 text-cyan-400">🏗️ Development Team</h4>
                <p className="text-gray-400 text-sm mb-2">Experienced blockchain developers and DeFi experts</p>
                <p className="text-gray-400 text-sm">5+ years in crypto space with successful track record</p>
              </div>
              <div className="glass-effect rounded-xl p-4 border border-emerald-400/20 bg-gradient-to-br from-emerald-400/5 to-green-400/5">
                <h4 className="font-semibold mb-3 text-emerald-400">📧 Get In Touch</h4>
                <div className="space-y-2 text-sm">
                  <div>Email: team@memestake.io</div>
                  <div>Telegram: @memestake_official</div>
                  <div>Twitter: @MemeStakeOfficial</div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}