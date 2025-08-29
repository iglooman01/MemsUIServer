import { useState } from "react";
import { Link } from "wouter";
import { Menu, X, Bell } from "lucide-react";
import { SiTelegram } from "react-icons/si";
import logoImage from "@/assets/logo.png";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 elevation-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <img 
              src={logoImage} 
              alt="MemeStake Logo" 
              className="h-10 w-10 rounded-full object-cover ring-2 ring-yellow-400/30" 
            />
            <span className="text-2xl font-bold text-slate-900">
              MemeStake
            </span>
          </Link>
          
          {/* Desktop Navigation - Center */}
          <div className="hidden lg:flex items-center gap-8">
            <Link href="/" className="text-slate-900 font-semibold hover:text-blue-600 transition-all duration-200">
              Dashboard
            </Link>
            <a 
              href="#about" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-slate-600 font-medium hover:text-blue-600 transition-all duration-200 cursor-pointer"
            >
              About
            </a>
            <a 
              href="#tokenomics" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#tokenomics')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-slate-600 font-medium hover:text-blue-600 transition-all duration-200 cursor-pointer"
            >
              Tokenomics
            </a>
            <a 
              href="#community" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#community')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-slate-600 font-medium hover:text-blue-600 transition-all duration-200 cursor-pointer"
            >
              Community
            </a>
            <a 
              href="#faq" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#faq')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-slate-600 font-medium hover:text-blue-600 transition-all duration-200 cursor-pointer"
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
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-slate-900 transition-all duration-200 font-medium hover:scale-105"
            >
              <SiTelegram className="w-4 h-4" />
              Join Telegram
            </a>
            
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-all duration-200">
              <Bell className="w-5 h-5 text-slate-600 hover:text-slate-900" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-600 font-mono bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
                0x1234...abcd
              </div>
              <a 
                href="https://meme-stake-ui-demo.replit.app/"
                className="btn-secondary border-red-200 text-red-600 hover:bg-red-50"
                data-testid="button-disconnect"
              >
                Disconnect
              </a>
            </div>
          </div>
          
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-all duration-200"
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-slate-900" />
            ) : (
              <Menu className="w-6 h-6 text-slate-900" />
            )}
          </button>
        </div>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-slate-200">
            <div className="flex flex-col gap-4 pt-4">
              <Link 
                href="/" 
                className="text-slate-900 font-semibold hover:text-blue-600 transition-all duration-200 py-2"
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
                className="text-gray-300 font-medium hover:text-cyan-400 transition-all duration-200 py-2 cursor-pointer"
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
                className="text-gray-300 font-medium hover:text-cyan-400 transition-all duration-200 py-2 cursor-pointer"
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
                className="text-gray-300 font-medium hover:text-cyan-400 transition-all duration-200 py-2 cursor-pointer"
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
                className="text-gray-300 font-medium hover:text-cyan-400 transition-all duration-200 py-2 cursor-pointer"
              >
                FAQ
              </a>
              <a 
                href="https://t.me/memestake_official" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-blue-600 hover:text-slate-900 transition-all duration-200 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <SiTelegram className="w-4 h-4" />
                Join Telegram
              </a>
              <div className="text-sm text-slate-600 font-mono bg-slate-100 px-3 py-2 rounded-lg border border-slate-200">
                0x1234...abcd
              </div>
              <a 
                href="https://meme-stake-ui-demo.replit.app/"
                className="mt-2 btn-secondary border-red-200 text-red-600 hover:bg-red-50 w-full text-center block"
                data-testid="button-mobile-disconnect"
                onClick={() => setMobileMenuOpen(false)}
              >
                Disconnect
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
