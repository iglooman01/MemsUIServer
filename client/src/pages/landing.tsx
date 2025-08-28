import { ArrowRight, Wallet } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

export default function Landing() {
  const [showWalletModal, setShowWalletModal] = useState(false);
  
  const stats = [
    { label: "Total Value Locked", value: "$2.1M", color: "text-cyan-400" },
    { label: "Active Stakers", value: "15,420", color: "text-emerald-400" },
    { label: "Average APY", value: "47%", color: "text-cyan-400" },
    { label: "Supported Tokens", value: "8", color: "text-emerald-400" },
  ];

  const wallets = [
    { name: "MetaMask", logo: "🦊", popular: true },
    { name: "WalletConnect", logo: "🔗", popular: true },
    { name: "Coinbase Wallet", logo: "🔵", popular: true },
    { name: "Trust Wallet", logo: "🛡️", popular: false },
    { name: "Rainbow", logo: "🌈", popular: false },
    { name: "Phantom", logo: "👻", popular: false },
  ];

  const handleWalletConnect = (walletName: string) => {
    // Simulate wallet connection process
    setTimeout(() => {
      // Redirect to dashboard after successful connection
      window.location.href = "https://mems-ui-server-dashbaord.replit.app/";
    }, 1000);
  };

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
            <button 
              onClick={() => setShowWalletModal(true)}
              className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-700 hover:to-emerald-700 text-white font-semibold text-lg rounded-xl transition-all duration-200 flex items-center gap-2 hover:scale-105"
              data-testid="button-connect-wallet"
            >
              <Wallet className="w-5 h-5" />
              Connect Wallet
            </button>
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

      {/* Wallet Selection Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-effect rounded-2xl p-6 w-full max-w-md border border-cyan-400/20 bg-gradient-to-br from-cyan-400/5 to-blue-400/5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Connect Wallet</h3>
              <button 
                onClick={() => setShowWalletModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
                data-testid="button-close-modal"
              >
                ✕
              </button>
            </div>
            
            <p className="text-gray-300 mb-6 text-sm">
              Choose your preferred wallet to connect and access your MemeStake dashboard.
            </p>
            
            <div className="space-y-3">
              {wallets.map((wallet, index) => (
                <button
                  key={index}
                  onClick={() => handleWalletConnect(wallet.name)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-cyan-400/40 bg-white/5 hover:bg-cyan-400/10 transition-all duration-200 group"
                  data-testid={`button-wallet-${wallet.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{wallet.logo}</span>
                    <span className="text-white font-medium">{wallet.name}</span>
                    {wallet.popular && (
                      <span className="text-xs bg-cyan-400/20 text-cyan-300 px-2 py-1 rounded-full">
                        Popular
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-cyan-400 transition-colors" />
                </button>
              ))}
            </div>
            
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-400">
                By connecting your wallet, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      )}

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
