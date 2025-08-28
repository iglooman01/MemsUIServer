import { useState, useEffect } from "react";

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [countdown, setCountdown] = useState({ days: 84, hours: 3, minutes: 0, seconds: 5 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [tasks, setTasks] = useState([
    { id: 1, name: "Join Telegram Group", icon: "📱", completed: true, url: "#" },
    { id: 2, name: "Join Telegram Channel", icon: "📢", completed: true, url: "#" },
    { id: 3, name: "Follow on Twitter/X", icon: "🐦", completed: true, url: "#" },
    { id: 4, name: "Subscribe YouTube", icon: "📺", completed: false, url: "#" },
    { id: 5, name: "Join Discord", icon: "🎮", completed: false, url: "#" }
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
        <section className="glass-effect rounded-2xl p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">Airdrop End</h2>
          <div className="w-full bg-gray-800 rounded-full h-3 mb-4">
            <div className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-3 rounded-full w-3/4"></div>
          </div>
          <div className="text-3xl font-bold">
            {countdown.days} Days : {countdown.hours} Hrs : {countdown.seconds} Sec
          </div>
        </section>

        {/* 3. NEWS BAR */}
        <section className="glass-effect rounded-2xl p-4">
          <div className="overflow-hidden whitespace-nowrap">
            <div className="animate-marquee inline-block">
              🚀 MemeStake airdrop is live! • Join now to get exclusive tokens • Limited time offer • Don't miss out!
            </div>
          </div>
        </section>

        {/* 4. AIRDROP - Large 2-column card */}
        <section className="glass-effect rounded-2xl p-8">
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* LEFT COLUMN */}
            <div className="space-y-8">
              
              {/* 1. Email Verification */}
              <div>
                <h3 className="text-xl font-semibold mb-4">1. Email Verification</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="flex-1 rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter your email"
                    />
                    <button
                      onClick={handleGetOtp}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold hover:opacity-90"
                    >
                      Get OTP
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="flex-1 rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
                      placeholder="Enter OTP"
                    />
                    <button
                      onClick={handleSubmitOtp}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold hover:opacity-90"
                    >
                      Submit
                    </button>
                  </div>
                  {emailVerified && (
                    <p className="text-emerald-300 flex items-center gap-2">
                      ✅ Your email is verified successfully.
                    </p>
                  )}
                </div>
              </div>

              {/* 2. Social Media Tasks */}
              <div>
                <h3 className="text-xl font-semibold mb-4">2. Social Media Tasks</h3>
                <div className="space-y-3">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-black/20">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{task.icon}</span>
                        <a href={task.url} className="text-white hover:text-cyan-400 transition-colors">
                          {task.name}
                        </a>
                      </div>
                      {task.completed ? (
                        <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-sm font-medium">
                          Completed
                        </span>
                      ) : (
                        <button
                          onClick={() => handleTaskComplete(task.id)}
                          className="px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-300 text-sm font-medium hover:bg-yellow-500/30"
                        >
                          Pending
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Claim Your Airdrop */}
              <div>
                <h3 className="text-xl font-semibold mb-4">3. Claim Your Airdrop</h3>
                <button
                  disabled={!emailVerified || !allTasksCompleted}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black text-lg font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Claim Now
                </button>
                {emailVerified && allTasksCompleted && (
                  <div className="mt-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <p className="text-emerald-300 font-medium">
                      🎉 Congratulations! Your Airdrop Tokens: 500
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-6">
              
              {/* My Wallet */}
              <div className="glass-effect rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-4">My Wallet</h4>
                <div className="text-gray-300 mb-4">0x1234...abcd</div>
                <div className="flex gap-2 text-2xl mb-4">🚀 💎 🎯 🔥</div>
                <button className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold hover:opacity-90">
                  Deposit Tokens
                </button>
              </div>

              {/* Token Details */}
              <div className="glass-effect rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-4">Token Details</h4>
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
                      className="px-2 py-1 rounded bg-white/10 text-xs hover:bg-white/20"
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
          <div className="glass-effect rounded-xl p-6">
            <h4 className="text-lg font-semibold mb-2">Total Users</h4>
            <div className="text-gray-400 mb-2">Meme Airdrop</div>
            <div className="text-4xl font-bold text-cyan-400">25,347</div>
          </div>

          {/* Meme Airdrop - Total Distribution */}
          <div className="glass-effect rounded-xl p-6">
            <h4 className="text-lg font-semibold mb-2">Meme Airdrop</h4>
            <div className="text-gray-400 mb-2">Total Airdrop Distribution</div>
            <div className="text-4xl font-bold text-emerald-400 animate-pulse">
              {airdropTotal.toLocaleString()}
            </div>
          </div>
        </section>

        {/* 6. ROADMAP */}
        <section id="roadmap" className="glass-effect rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-center mb-8">Roadmap</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center text-black font-bold text-xl">
                Q1
              </div>
              <h3 className="font-semibold mb-2">Meme Staking Launch</h3>
              <p className="text-gray-400 text-sm">Platform launch with core staking features</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center text-black font-bold text-xl">
                Q2
              </div>
              <h3 className="font-semibold mb-2">Meme NFT Pools</h3>
              <p className="text-gray-400 text-sm">NFT integration and special reward pools</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center text-black font-bold text-xl">
                Q3
              </div>
              <h3 className="font-semibold mb-2">Meme Gaming Integration</h3>
              <p className="text-gray-400 text-sm">Play-to-earn gaming mechanics</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full mx-auto mb-4 flex items-center justify-center text-black font-bold text-xl">
                Q4
              </div>
              <h3 className="font-semibold mb-2">Cross-chain Staking</h3>
              <p className="text-gray-400 text-sm">Multi-blockchain support and expansion</p>
            </div>
          </div>
        </section>

        {/* 7. COMMUNITY */}
        <section className="glass-effect rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-center mb-8">Community</h2>
          
          {/* Total Airdrop Distribution Counter */}
          <div className="text-center mb-8">
            <div className="text-6xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text animate-pulse">
              {airdropTotal.toLocaleString()}
            </div>
            <div className="text-gray-400 mt-2">Total Airdrop Distribution</div>
            <div className="text-xs text-gray-500 mt-1">✨ Updates every 5 seconds</div>
          </div>

          {/* Top 5 Referrals */}
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-center mb-4">Top 5 Referrals</h3>
            <div className="space-y-2">
              {[
                { rank: 1, address: "0xAbc...123", referrals: 847 },
                { rank: 2, address: "0xDef...456", referrals: 623 },
                { rank: 3, address: "0xGhi...789", referrals: 445 },
                { rank: 4, address: "0xJkl...012", referrals: 387 },
                { rank: 5, address: "0xMno...345", referrals: 291 }
              ].map((user) => (
                <div key={user.rank} className="flex items-center justify-between p-3 rounded-lg bg-black/20">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full flex items-center justify-center text-black text-sm font-bold">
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
        <footer className="glass-effect rounded-2xl p-8 text-center">
          <div className="flex flex-wrap justify-center gap-6 mb-6">
            <a href="#about" className="text-gray-400 hover:text-cyan-400 transition-colors">About</a>
            <a href="#staking" className="text-gray-400 hover:text-cyan-400 transition-colors">Staking</a>
            <a href="#whitepaper" className="text-gray-400 hover:text-cyan-400 transition-colors">Whitepaper</a>
            <a href="#smart-contract" className="text-gray-400 hover:text-cyan-400 transition-colors">Smart Contract</a>
            <a href="#roadmap" className="text-gray-400 hover:text-cyan-400 transition-colors">Roadmap</a>
          </div>
          <div className="flex justify-center gap-4 text-2xl">
            <a href="#" className="hover:scale-110 transition-transform">📱</a>
            <a href="#" className="hover:scale-110 transition-transform">🐦</a>
            <a href="#" className="hover:scale-110 transition-transform">📺</a>
            <a href="#" className="hover:scale-110 transition-transform">🎮</a>
          </div>
        </footer>

      </div>
    </div>
  );
}