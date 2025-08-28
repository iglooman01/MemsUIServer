import { useState, useEffect } from "react";
import { ChevronDown, Copy, ExternalLink, Users, TrendingUp, Shield, Zap } from "lucide-react";

export default function Dashboard() {
  const [countdown, setCountdown] = useState({ days: 30, hours: 6, minutes: 24, seconds: 50 });
  const [airdropTotal, setAirdropTotal] = useState(47832);
  const [totalHolders, setTotalHolders] = useState(25347);
  const [activeStakers, setActiveStakers] = useState(15420);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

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

  // Live counters
  useEffect(() => {
    const counter = setInterval(() => {
      setAirdropTotal(prev => prev + Math.floor(Math.random() * 3) + 1);
      setTotalHolders(prev => prev + Math.floor(Math.random() * 2));
      setActiveStakers(prev => prev + Math.floor(Math.random() * 2));
    }, 5000);

    return () => clearInterval(counter);
  }, []);

  const handleCopyContract = () => {
    navigator.clipboard.writeText("0xAbCdEf1234567890AbCdEf1234567890AbCdEf12");
    alert("Contract address copied!");
  };

  const faqData = [
    {
      question: "What is MemeStake?",
      answer: "MemeStake is a stake-to-earn meme token project with audited contracts, transparent tokenomics, and community rewards."
    },
    {
      question: "How does staking work?",
      answer: "Stake tokens into pools to earn rewards over time. Yields depend on pool allocation, duration, and program parameters announced at launch."
    },
    {
      question: "Is the smart contract audited?",
      answer: "Yes. The contracts are audited and the reports will be linked from our whitepaper and website once the final review is complete."
    },
    {
      question: "What are the tokenomics?",
      answer: "Total supply: 1B tokens. 50% Public Sale, 30% Staking Rewards, 20% Team & Development with 2-year vesting."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1020] to-[#1B0F3F] text-white">
      {/* Hero Section */}
      <section className="py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Stake Memes.
            </span>
            <br />
            <span className="text-white">Earn Big.</span>
          </h1>
          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">
            Turn your favorite meme tokens into daily passive income.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pb-20 space-y-16">
        
        {/* Airdrop Section */}
        <section className="text-center">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-full px-6 py-2 mb-4">
            <span className="text-red-400">🎁</span>
            <span className="text-red-400 font-semibold">AIRDROP</span>
            <span className="text-orange-400">🔥</span>
            <span className="text-orange-400 font-semibold">EXCLUSIVE</span>
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            🚀 Decentralized MemeStake Token Airdrop
          </h2>
          <p className="text-lg text-gray-300 mb-12 max-w-3xl mx-auto">
            Get ready for the biggest meme token airdrop of 2025! Early participants get exclusive bonuses.
          </p>

          {/* Launch Timeline */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="glass-effect rounded-2xl p-8">
              <div className="text-4xl mb-4">⏰</div>
              <h3 className="text-xl font-bold mb-4">LAUNCH TIMELINE</h3>
              <div className="space-y-4 text-left">
                <div>
                  <div className="font-semibold text-cyan-400">Phase 1: Airdrop Launch</div>
                  <div className="text-gray-400">Distribution of 10M MEME tokens</div>
                </div>
                <div>
                  <div className="font-semibold text-purple-400">Phase 2: Staking Program</div>
                  <div className="text-gray-400">Starts immediately after airdrop</div>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-8">
              <div className="text-6xl font-bold text-cyan-400 mb-2">{countdown.days}</div>
              <div className="text-sm text-gray-400 mb-4">DAYS</div>
              <div className="flex justify-center gap-4 text-2xl font-bold">
                <div>
                  <div className="text-cyan-400">{countdown.hours.toString().padStart(2, '0')}</div>
                  <div className="text-xs text-gray-400">HRS</div>
                </div>
                <div className="text-gray-500">:</div>
                <div>
                  <div className="text-purple-400">{countdown.minutes.toString().padStart(2, '0')}</div>
                  <div className="text-xs text-gray-400">MIN</div>
                </div>
                <div className="text-gray-500">:</div>
                <div>
                  <div className="text-pink-400">{countdown.seconds.toString().padStart(2, '0')}</div>
                  <div className="text-xs text-gray-400">SEC</div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="text-cyan-400 font-semibold mb-2">💎Staking rewards up to 250% APY start after airdrop completion</div>
          </div>
        </section>

        {/* Live Data Section */}
        <section className="text-center">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/30 rounded-full px-6 py-2 mb-8">
            <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-red-400 font-semibold">LIVE DATA</span>
          </div>

          <div className="glass-effect rounded-3xl p-12 text-center">
            <div className="text-6xl md:text-8xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text mb-4">
              {airdropTotal.toLocaleString()}
            </div>
            <div className="text-xl text-gray-300 mb-2">🏆 Total Token Holders</div>
            <div className="text-cyan-400 text-sm">↗ Live Updates Every 5s</div>
          </div>
        </section>

        {/* Your Dashboard */}
        <section className="glass-effect rounded-3xl p-12">
          <h2 className="text-3xl font-bold text-center mb-12">Your Staking Dashboard</h2>
          <p className="text-gray-300 text-center mb-12">Track your meme token portfolio and maximize your passive income</p>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-effect rounded-2xl p-6 text-center">
              <div className="text-4xl mb-4">💰</div>
              <div className="text-2xl font-bold text-cyan-400 mb-2">$2,847.50</div>
              <div className="text-gray-300">Portfolio Value</div>
            </div>
            
            <div className="glass-effect rounded-2xl p-6 text-center">
              <div className="text-4xl mb-4">📈</div>
              <div className="text-2xl font-bold text-emerald-400 mb-2">+127%</div>
              <div className="text-gray-300">Total Returns</div>
            </div>
            
            <div className="glass-effect rounded-2xl p-6 text-center">
              <div className="text-4xl mb-4">⚡</div>
              <div className="text-2xl font-bold text-purple-400 mb-2">500</div>
              <div className="text-gray-300">Airdrop Tokens</div>
            </div>
          </div>
        </section>

        {/* Tokenomics */}
        <section className="glass-effect rounded-3xl p-12">
          <h2 className="text-3xl font-bold text-center mb-4">Tokenomics</h2>
          <p className="text-gray-300 text-center mb-12">Fair and transparent token distribution</p>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="glass-effect rounded-2xl p-8 text-center">
              <div className="text-5xl font-bold text-cyan-400 mb-4">1B</div>
              <div className="text-gray-300 mb-2">Total Supply</div>
            </div>
            
            <div className="glass-effect rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">🚀</div>
              <div className="text-xl font-bold text-emerald-400 mb-2">Public Sale - 50%</div>
              <div className="text-gray-300">500M tokens available</div>
            </div>
            
            <div className="glass-effect rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">💎</div>
              <div className="text-xl font-bold text-cyan-400 mb-2">Staking Rewards - 30%</div>
              <div className="text-gray-300">300M for incentives</div>
            </div>
            
            <div className="glass-effect rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">👥</div>
              <div className="text-xl font-bold text-purple-400 mb-2">Team & Development - 20%</div>
              <div className="text-gray-300">200M with 2-year vesting</div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="glass-effect rounded-3xl p-12">
          <h2 className="text-3xl font-bold text-center mb-4">Frequently Asked Questions</h2>
          <p className="text-gray-300 text-center mb-12">Everything you need to know about MemeStake</p>
          
          <div className="max-w-4xl mx-auto space-y-6">
            {faqData.map((faq, index) => (
              <div key={index} className="glass-effect rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                  className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <span className="text-lg font-semibold">{faq.question}</span>
                  <ChevronDown 
                    className={`w-5 h-5 transition-transform ${
                      expandedFaq === index ? 'rotate-180' : ''
                    }`} 
                  />
                </button>
                {expandedFaq === index && (
                  <div className="px-8 pb-6 text-gray-300">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="glass-effect rounded-2xl p-8 inline-block">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-bold mb-4">Still need help?</h3>
              <p className="text-gray-300 mb-6">Our community team is here to help you get started</p>
              <button className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-xl font-semibold text-black hover:opacity-90 transition-opacity">
                Contact Support
              </button>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="glass-effect rounded-3xl p-12">
          <h2 className="text-3xl font-bold text-center mb-8">About MemeStake</h2>
          
          <div className="max-w-4xl mx-auto text-center mb-12">
            <p className="text-lg text-gray-300 mb-6">
              We're building the future of meme tokens by combining viral culture with serious DeFi technology. 
              Our mission is to create sustainable value for holders while maintaining the fun and community spirit that makes memes special.
            </p>
            <p className="text-gray-300">
              Founded by experienced DeFi developers and meme enthusiasts, MemeStake represents a new generation of projects 
              that prioritize transparency, community rewards, and long-term sustainability.
            </p>
          </div>

          <div className="glass-effect rounded-2xl p-8 bg-gray-900/20">
            <h3 className="text-xl font-bold mb-4">Smart Contract Preview</h3>
            <div className="bg-black/50 rounded-xl p-6 text-sm font-mono text-green-400">
              <div className="text-gray-500">// MemeStake Contract</div>
              <br />
              <div>contract MemeStake {`{`}</div>
              <div className="ml-4">uint256 public totalSupply = 1e9;</div>
              <div className="ml-4">uint256 public stakingRewards;</div>
              <div className="ml-4">mapping(address {'=>'} uint256) stakes;</div>
              <br />
              <div className="ml-4">function stake(uint256 amount) {`{`}</div>
              <div className="ml-8 text-gray-400">// Audited staking logic</div>
              <div className="ml-4">{`}`}</div>
              <div>{`}`}</div>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="glass-effect rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Subscribe to our newsletter</h2>
          <p className="text-gray-300 mb-8">Get product news, tips, and the occasional meme. Unsubscribe anytime.</p>
          
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl bg-black/30 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400"
            />
            <button className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-purple-400 rounded-xl font-semibold text-black hover:opacity-90 transition-opacity">
              Subscribe
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}