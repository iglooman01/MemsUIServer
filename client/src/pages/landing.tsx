import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const stats = [
    { label: "Total Value Locked", value: "$2.1M", color: "text-cyan-400" },
    { label: "Active Stakers", value: "15,420", color: "text-emerald-400" },
    { label: "Average APY", value: "47%", color: "text-cyan-400" },
    { label: "Supported Tokens", value: "8", color: "text-emerald-400" },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-32 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Stake Memes,
            </span>
            <br />
            <span className="text-white">Earn Rewards</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/70 mb-8 max-w-3xl mx-auto">
            Join the ultimate meme coin staking platform. Complete tasks, claim airdrops, and maximize your crypto rewards.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link href="/dashboard">
              <button 
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-semibold text-lg hover:opacity-90 transition-opacity cyber-glow"
                data-testid="button-start-earning"
              >
                Start Earning Now
                <ArrowRight className="inline w-5 h-5 ml-2" />
              </button>
            </Link>
            <button 
              className="px-8 py-4 rounded-xl border border-cyan-400/40 text-cyan-300 font-semibold text-lg hover:bg-cyan-400/10 transition-colors"
              data-testid="button-whitepaper"
            >
              View Whitepaper
            </button>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 glass-effect rounded-2xl p-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className={`text-3xl font-bold ${stat.color}`} data-testid={`stat-${index}-value`}>
                  {stat.value}
                </div>
                <div className="text-sm text-white/60" data-testid={`stat-${index}-label`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center">
                  <span className="text-xl font-bold text-black">M</span>
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  MemeStake
                </span>
              </div>
              <p className="text-white/70 mb-6 max-w-md">
                The ultimate meme coin staking platform. Stake your favorite meme tokens and earn passive rewards.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-white/70">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                <li><a href="#staking" className="hover:text-white transition-colors">Staking</a></li>
                <li><a href="#referrals" className="hover:text-white transition-colors">Referrals</a></li>
                <li><a href="#rewards" className="hover:text-white transition-colors">Rewards</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-white/70">
                <li><a href="#" className="hover:text-white transition-colors">Whitepaper</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/10 mt-12 pt-8 text-center text-white/60">
            <p>&copy; 2024 MemeStake. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
