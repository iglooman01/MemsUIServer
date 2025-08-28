import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Bell, Menu, X } from "lucide-react";
import Notifications from "./notifications";
import logoImage from "@/assets/logo.png";

interface NavbarProps {}

export default function Navbar({}: NavbarProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "#whitepaper", label: "Whitepaper" },
    { href: "#smart-contract", label: "Smart Contract" },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-effect border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <img src={logoImage} alt="MemeStake Logo" className="h-9 w-9 rounded-full object-cover" />
            <span className="text-xl font-semibold text-white">
              MemeStake
            </span>
          </Link>
          
          {/* Center Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-white hover:text-cyan-400 transition-colors font-medium">
              Dashboard
            </Link>
            <a href="#about" className="text-gray-300 hover:text-cyan-400 transition-colors font-medium">
              About
            </a>
            <a href="#roadmap" className="text-gray-300 hover:text-cyan-400 transition-colors font-medium">
              Roadmap
            </a>
          </div>
          
          {/* Right side actions */}
          <div className="flex items-center gap-4">
            <a href="#" className="text-gray-300 hover:text-cyan-400 transition-colors font-medium">
              Join Telegram Group
            </a>
            <button className="text-gray-300 hover:text-white transition-colors">
              🔔
            </button>
            <div className="text-sm text-gray-300">
              0x1234...abcd
            </div>
            <button 
              className="hidden md:block px-4 py-2 rounded-lg border border-white/20 text-gray-300 hover:text-white hover:border-white/40 transition-colors"
              data-testid="button-disconnect"
            >
              Disconnect
            </button>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md hover:bg-white/10"
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-white/70 hover:text-white transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <button 
                className="mt-3 px-4 py-2 rounded-full bg-white/10 text-white font-medium w-full"
                data-testid="button-mobile-disconnect"
              >
                Disconnect
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
