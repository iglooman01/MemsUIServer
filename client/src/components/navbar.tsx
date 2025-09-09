import { useState } from "react";
import { Link } from "wouter";
import { Menu, X, Bell } from "lucide-react";
import { SiTelegram } from "react-icons/si";
import logoImage from "@/assets/logo.png";
import { useWallet } from "@/contexts/WalletContext";
import { NetworkSwitcher } from "@/components/network-switcher";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { walletAddress, isConnected, disconnectWallet } = useWallet();

  // Helper function to format wallet address
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <img 
              src={logoImage} 
              alt="MemeStake Logo" 
              className="h-10 w-10 rounded-full object-cover ring-2 ring-yellow-400/30" 
            />
            <span className="text-2xl font-bold text-yellow-400">
              MemeStake
            </span>
          </Link>
          
          {/* Desktop Navigation - Center */}
          <div className="hidden lg:flex items-center gap-8">
            <Link href="/" className="text-white font-semibold hover:text-yellow-400 transition-all duration-200">
              Home
            </Link>
            <Link href="/dashboard" className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200">
              Dashboard
            </Link>
            <a 
              href="#about" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 cursor-pointer"
            >
              About
            </a>
            <a 
              href="#tokenomics" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#tokenomics')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 cursor-pointer"
            >
              Tokenomics
            </a>
            <a 
              href="#community" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#community')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 cursor-pointer"
            >
              Community
            </a>
            <a 
              href="#faq" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#faq')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 cursor-pointer"
            >
              FAQ
            </a>
          </div>
          
          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-6">
            <a 
              href="https://t.me/memestake_official" 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-yellow-400 hover:text-white transition-all duration-200 font-medium hover:scale-105"
            >
              <SiTelegram className="w-4 h-4" />
              Join Telegram
            </a>
            
            <button className="p-2 hover:bg-white/10 rounded-lg transition-all duration-200">
              <Bell className="w-5 h-5 text-gray-300 hover:text-white" />
            </button>
            
            {isConnected && walletAddress && (
              <div className="flex items-center gap-3">
                <NetworkSwitcher />
                <div className="text-sm text-gray-400 font-mono bg-white/5 px-3 py-1 rounded-lg" data-testid="text-wallet-address">
                  {formatAddress(walletAddress)}
                </div>
                <button 
                  onClick={disconnectWallet}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700 text-black font-medium rounded-lg transition-all duration-200 text-center"
                  data-testid="button-disconnect"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
          
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-all duration-200"
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-white/10">
            <div className="flex flex-col gap-4 pt-4">
              <Link 
                href="/" 
                className="text-white font-semibold hover:text-yellow-400 transition-all duration-200 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link 
                href="/dashboard" 
                className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <a 
                href="#about" 
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
                  setMobileMenuOpen(false);
                }}
                className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 py-2 cursor-pointer"
              >
                About
              </a>
              <a 
                href="#tokenomics" 
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#tokenomics')?.scrollIntoView({ behavior: 'smooth' });
                  setMobileMenuOpen(false);
                }}
                className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 py-2 cursor-pointer"
              >
                Tokenomics
              </a>
              <a 
                href="#community" 
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#community')?.scrollIntoView({ behavior: 'smooth' });
                  setMobileMenuOpen(false);
                }}
                className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 py-2 cursor-pointer"
              >
                Community
              </a>
              <a 
                href="#faq" 
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#faq')?.scrollIntoView({ behavior: 'smooth' });
                  setMobileMenuOpen(false);
                }}
                className="text-gray-300 font-medium hover:text-yellow-400 transition-all duration-200 py-2 cursor-pointer"
              >
                FAQ
              </a>
              <a 
                href="https://t.me/memestake_official" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-yellow-400 hover:text-white transition-all duration-200 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <SiTelegram className="w-4 h-4" />
                Join Telegram
              </a>
              {isConnected && walletAddress && (
                <div className="space-y-3 pt-4 border-t border-white/10">
                  <NetworkSwitcher />
                  <div className="text-sm text-gray-400 font-mono bg-white/5 px-3 py-2 rounded-lg" data-testid="text-mobile-wallet-address">
                    {formatAddress(walletAddress)}
                  </div>
                  <button 
                    onClick={() => {
                      disconnectWallet();
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-medium rounded-lg w-full transition-all duration-200 text-center"
                    data-testid="button-mobile-disconnect"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
