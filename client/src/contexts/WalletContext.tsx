import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { ethers, BrowserProvider } from "ethers";
import { ArrowRight } from "lucide-react";

interface WalletContextType {
  walletAddress: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectWallet: () => void;
  disconnectWallet: () => void;
  provider: BrowserProvider | null;
  showWalletModal: boolean;
  setShowWalletModal: (show: boolean) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);

  const isConnected = !!walletAddress;

  // Wallet types
  const wallets = [
    { name: "MetaMask", logo: "🦊", popular: true, id: "metamask" },
    { name: "Trust Wallet", logo: "🛡️", popular: true, id: "trust" },
    { name: "SafePal", logo: "🔐", popular: true, id: "safepal" },
  ];

  // Check if wallet was previously connected on page load
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          
          if (accounts.length > 0) {
            const address = await accounts[0].getAddress();
            setWalletAddress(address);
            setProvider(provider);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };

    checkConnection();
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setWalletAddress(accounts[0]);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      };
    }
  }, []);

  const connectWallet = () => {
    setShowWalletModal(true);
  };

  const connectSpecificWallet = async (walletType: string): Promise<string | null> => {
    let walletProvider = null;
    
    // Get specific wallet provider
    switch (walletType) {
      case 'metamask':
        walletProvider = window.ethereum;
        break;
      case 'trust':
        walletProvider = window.ethereum; // Trust Wallet also uses window.ethereum
        break;
      case 'safepal':
        walletProvider = window.ethereum; // SafePal also uses window.ethereum
        break;
      default:
        walletProvider = window.ethereum;
    }

    if (typeof window === 'undefined' || !walletProvider) {
      alert(`${walletType} wallet is not installed. Please install it to connect.`);
      return null;
    }

    setIsConnecting(true);

    try {
      // Request account access
      await walletProvider.request({ method: 'eth_requestAccounts' });
      
      const provider = new ethers.BrowserProvider(walletProvider);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      setWalletAddress(address);
      setProvider(provider);
      setIsConnecting(false);
      setShowWalletModal(false);
      
      return address;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      setIsConnecting(false);
      
      if ((error as any).code === 4001) {
        alert('Wallet connection rejected by user.');
      } else {
        alert('Failed to connect wallet. Please try again.');
      }
      
      return null;
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setProvider(null);
  };

  const value: WalletContextType = {
    walletAddress,
    isConnected,
    isConnecting,
    connectWallet,
    disconnectWallet,
    provider,
    showWalletModal,
    setShowWalletModal,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
      
      {/* Wallet Selection Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-effect rounded-2xl p-6 w-full max-w-md border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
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
                  onClick={() => connectSpecificWallet(wallet.id)}
                  disabled={isConnecting}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-yellow-400/40 bg-white/5 hover:bg-yellow-400/10 transition-all duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid={`button-wallet-${wallet.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{wallet.logo}</span>
                    <span className="text-white font-medium">{wallet.name}</span>
                    {wallet.popular && (
                      <span className="text-xs bg-yellow-400/20 text-yellow-300 px-2 py-1 rounded-full">
                        Popular
                      </span>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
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
    </WalletContext.Provider>
  );
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any;
  }
}