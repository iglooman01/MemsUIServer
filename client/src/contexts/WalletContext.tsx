import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { ethers, BrowserProvider } from "ethers";
import { ArrowRight } from "lucide-react";
import { bscScanService, BSCNetwork, BSC_NETWORKS, TokenBalance, Transaction } from "@/lib/bscscan";
import { contractService, ReferralData } from "@/lib/contract";
import { apiRequest } from "@/lib/queryClient";

interface WalletContextType {
  walletAddress: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectWallet: () => void;
  disconnectWallet: () => void;
  provider: BrowserProvider | null;
  showWalletModal: boolean;
  setShowWalletModal: (show: boolean) => void;
  // Network management
  currentNetwork: BSCNetwork;
  setCurrentNetwork: (network: BSCNetwork) => void;
  switchNetwork: (network: BSCNetwork) => Promise<void>;
  // BSCScan integration
  bnbBalance: string | null;
  tokenBalances: TokenBalance[];
  isLoadingBalances: boolean;
  refreshBalances: () => Promise<void>;
  getTransactions: (limit?: number) => Promise<Transaction[]>;
  isApiKeyConfigured: boolean;
  // Contract integration
  referralData: ReferralData | null;
  isLoadingContract: boolean;
  refreshContractData: () => Promise<void>;
  isContractInitialized: boolean;
  // Database referral data
  dbReferralCount: number | null;
  isLoadingDbReferrals: boolean;
  refreshDbReferralData: () => Promise<void>;
  // Claim functions
  claimAirdrop: () => Promise<ethers.TransactionResponse>;
  claimComm: () => Promise<ethers.TransactionResponse>;
  isClaimingAirdrop: boolean;
  isClaimingComm: boolean;
  // Manual refresh
  forceRefreshAccount: () => Promise<void>;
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
  
  // Network state - Default to testnet since contract is deployed there
  const [currentNetwork, setCurrentNetwork] = useState<BSCNetwork>(BSCNetwork.TESTNET);
  
  // BSCScan state
  const [bnbBalance, setBnbBalance] = useState<string | null>(null);
  const [tokenBalances, setTokenBalances] = useState<TokenBalance[]>([]);
  const [isLoadingBalances, setIsLoadingBalances] = useState(false);

  // Contract state
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [isLoadingContract, setIsLoadingContract] = useState(false);
  const [isContractInitialized, setIsContractInitialized] = useState(false);
  const [isClaimingAirdrop, setIsClaimingAirdrop] = useState(false);
  const [isClaimingComm, setIsClaimingComm] = useState(false);
  
  // Database referral state
  const [dbReferralCount, setDbReferralCount] = useState<number | null>(null);
  const [isLoadingDbReferrals, setIsLoadingDbReferrals] = useState(false);

  const isConnected = !!walletAddress;
  const isApiKeyConfigured = bscScanService.isApiKeyConfigured();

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
          // Request accounts to check if already connected
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          
          if (accounts.length > 0) {
            const provider = new ethers.BrowserProvider(window.ethereum);
            setWalletAddress(accounts[0]);
            setProvider(provider);
            console.log('Auto-connected to wallet:', accounts[0]);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };

    checkConnection();
  }, []);

  // Listen for account and network changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const handleAccountsChanged = async (accounts: string[]) => {
        console.log('accountsChanged event triggered with accounts:', accounts);
        
        if (accounts.length === 0) {
          console.log('Wallet disconnected');
          disconnectWallet();
        } else {
          console.log('Account switched to:', accounts[0]);
          setWalletAddress(accounts[0]);
          
          // Update provider with new account
          try {
            const newProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(newProvider);
            
            // Clear previous data
            setBnbBalance(null);
            setTokenBalances([]);
            setReferralData(null);
            setIsContractInitialized(false);
          } catch (error) {
            console.error('Error updating provider after account change:', error);
          }
        }
      };

      const handleChainChanged = (chainId: string) => {
        console.log('Network changed to chainId:', chainId);
        // Parse chain ID and update network state
        const chainIdNum = parseInt(chainId, 16);
        if (chainIdNum === 97) {
          setCurrentNetwork(BSCNetwork.TESTNET);
        } else if (chainIdNum === 56) {
          setCurrentNetwork(BSCNetwork.MAINNET);
        }
        // Refresh provider after network change
        if (window.ethereum) {
          try {
            const newProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(newProvider);
          } catch (error) {
            console.error('Error updating provider after network change:', error);
          }
        }
      };

      // Add event listeners
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      console.log('Event listeners registered for accountsChanged and chainChanged');

      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
          console.log('Event listeners removed');
        }
      };
    }
  }, []);

  // Manual refresh current accounts (fallback for when events don't fire)
  const refreshCurrentAccount = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        
        if (accounts.length > 0 && accounts[0] !== walletAddress) {
          console.log('🔄 Account changed detected during manual refresh from', walletAddress, 'to', accounts[0]);
          setWalletAddress(accounts[0]);
          
          const newProvider = new ethers.BrowserProvider(window.ethereum);
          setProvider(newProvider);
          
          // Clear previous data
          setBnbBalance(null);
          setTokenBalances([]);
          setReferralData(null);
          setIsContractInitialized(false);
        } else if (accounts.length === 0 && walletAddress) {
          console.log('❌ Wallet disconnected detected during manual refresh');
          disconnectWallet();
        }
      } catch (error) {
        console.error('Error during manual account refresh:', error);
      }
    }
  };

  // Auto-refresh balances when wallet connects or network changes
  useEffect(() => {
    if (isConnected && isApiKeyConfigured) {
      refreshBalances();
    }
  }, [walletAddress, currentNetwork, isConnected, isApiKeyConfigured]);

  // Force manual account refresh (for UI button)
  const forceRefreshAccount = async () => {
    console.log('🔍 Force refreshing accounts - Current wallet:', walletAddress);
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        console.log('🔍 All accounts from wallet:', accounts);
        
        if (accounts.length > 0) {
          if (accounts[0] !== walletAddress) {
            console.log('🔄 FORCE: Account changed from', walletAddress, 'to', accounts[0]);
            setWalletAddress(accounts[0]);
            
            const newProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(newProvider);
            
            // Clear previous data
            setBnbBalance(null);
            setTokenBalances([]);
            setReferralData(null);
            setIsContractInitialized(false);
          } else {
            console.log('✅ Account is already up to date:', accounts[0]);
          }
        } else {
          console.log('❌ No accounts found');
          disconnectWallet();
        }
      } catch (error) {
        console.error('Error during force account refresh:', error);
      }
    }
  };

  // Periodically check for account changes (backup for unreliable events)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      const interval = setInterval(refreshCurrentAccount, 2000); // Check every 2 seconds
      
      return () => clearInterval(interval);
    }
  }, [walletAddress]);

  // Initialize contract when wallet connects and network changes
  useEffect(() => {
    if (isConnected && provider) {
      initializeContract();
    }
  }, [isConnected, provider, currentNetwork]);

  // Initialize the smart contract
  const initializeContract = async () => {
    if (!provider) {
      console.log('No provider available for contract initialization');
      return;
    }
    
    console.log('🔧 Initializing contract with network:', currentNetwork, 'wallet:', walletAddress);
    
    try {
      await contractService.initialize(provider, currentNetwork);
      setIsContractInitialized(true);
      console.log('✅ Contract initialized successfully');
      
      // Refresh contract data directly (bypass state check since we just initialized)
      if (walletAddress) {
        console.log('🔄 Refreshing contract data for wallet:', walletAddress);
        setIsLoadingContract(true);
        
        try {
          const data = await contractService.getReferralData(walletAddress);
          console.log('📊 Contract data received:', data);
          setReferralData(data);
        } catch (error) {
          console.error('❌ Error fetching contract data:', error);
          // Set fallback data when contract fails but we have database data
          if (dbReferralCount !== null) {
            console.log('🔄 Using database fallback data for referrals');
            setReferralData({
              userReferrals: dbReferralCount.toString(),
              userReferralTokens: (dbReferralCount * 300).toString(), // 300 tokens per referral
              userClaimable: '0',
              referralPer: '0'
            });
          } else {
            setReferralData(null);
          }
        } finally {
          setIsLoadingContract(false);
        }
      }
    } catch (error) {
      console.error('❌ Error initializing contract:', error);
      setIsContractInitialized(false);
      
      // Even if contract fails, provide fallback data from database
      if (walletAddress && dbReferralCount !== null) {
        console.log('🔄 Contract failed, using database fallback for referrals');
        setReferralData({
          userReferrals: dbReferralCount.toString(),
          userReferralTokens: (dbReferralCount * 300).toString(), // 300 tokens per referral
          userClaimable: '0',
          referralPer: '0'
        });
      }
    }
  };

  // Refresh contract data
  const refreshContractData = async () => {
    if (!walletAddress) {
      console.log('Cannot refresh contract data - no wallet address');
      return;
    }
    
    console.log('🔄 Refreshing contract data for wallet:', walletAddress);
    setIsLoadingContract(true);
    
    try {
      if (isContractInitialized) {
        // Try to get data from smart contract first
        const data = await contractService.getReferralData(walletAddress);
        console.log('📊 Contract data received:', data);
        setReferralData(data);
      } else {
        throw new Error('Contract not initialized, using fallback');
      }
    } catch (error) {
      console.error('❌ Error fetching contract data, using database fallback:', error);
      
      // Always fall back to database data when contract fails
      if (dbReferralCount !== null) {
        console.log('🔄 Using database fallback data');
        setReferralData({
          userReferrals: dbReferralCount.toString(),
          userReferralTokens: (dbReferralCount * 300).toString(), // 300 tokens per referral
          userClaimable: '0',
          referralPer: '0'
        });
      } else {
        // If no database data either, show zeros
        setReferralData({
          userReferrals: '0',
          userReferralTokens: '0',
          userClaimable: '0',
          referralPer: '0'
        });
      }
    } finally {
      setIsLoadingContract(false);
    }
  };

  // Claim airdrop function
  const claimAirdrop = async () => {
    if (!isContractInitialized) {
      throw new Error("Contract not initialized");
    }

    setIsClaimingAirdrop(true);
    try {
      const tx = await contractService.claimAirdrop();
      console.log("Airdrop claim transaction:", tx.hash);
      
      // Wait for confirmation
      await tx.wait();
      console.log("Airdrop claimed successfully!");
      
      // Refresh contract data after successful claim
      await refreshContractData();
      
      return tx;
    } catch (error) {
      console.error("Error claiming airdrop:", error);
      throw error;
    } finally {
      setIsClaimingAirdrop(false);
    }
  };

  // Claim commission function
  const claimComm = async () => {
    if (!isContractInitialized) {
      throw new Error("Contract not initialized");
    }

    setIsClaimingComm(true);
    try {
      const tx = await contractService.claimComm();
      console.log("Commission claim transaction:", tx.hash);
      
      // Wait for confirmation
      await tx.wait();
      console.log("Commission claimed successfully!");
      
      // Refresh contract data after successful claim
      await refreshContractData();
      
      return tx;
    } catch (error) {
      console.error("Error claiming commission:", error);
      throw error;
    } finally {
      setIsClaimingComm(false);
    }
  };

  // Network switching function
  const switchNetwork = async (network: BSCNetwork) => {
    if (!provider) {
      console.error('No provider available for network switching');
      return;
    }

    const networkConfig = BSC_NETWORKS[network];
    
    try {
      // Try to switch to the network
      await provider.send('wallet_switchEthereumChain', [{
        chainId: `0x${networkConfig.chainId.toString(16)}`
      }]);
      setCurrentNetwork(network);
    } catch (error: any) {
      // If network doesn't exist, add it
      if (error.code === 4902) {
        try {
          await provider.send('wallet_addEthereumChain', [{
            chainId: `0x${networkConfig.chainId.toString(16)}`,
            chainName: networkConfig.name,
            nativeCurrency: {
              name: networkConfig.symbol,
              symbol: networkConfig.symbol,
              decimals: 18
            },
            rpcUrls: [networkConfig.rpcUrl],
            blockExplorerUrls: [networkConfig.explorerUrl]
          }]);
          setCurrentNetwork(network);
        } catch (addError) {
          console.error('Error adding network:', addError);
        }
      } else {
        console.error('Error switching network:', error);
      }
    }
  };

  // Refresh balances from BSCScan
  const refreshBalances = async () => {
    if (!walletAddress || !isApiKeyConfigured) return;
    
    setIsLoadingBalances(true);
    
    try {
      // Get BNB balance
      const bnbBalance = await bscScanService.getBNBBalance(walletAddress, currentNetwork);
      setBnbBalance(bnbBalance);
      
      // Get token balances
      const tokenBalances = await bscScanService.getTokenBalances(walletAddress, currentNetwork);
      setTokenBalances(tokenBalances);
    } catch (error) {
      console.error('Error fetching balances:', error);
    } finally {
      setIsLoadingBalances(false);
    }
  };

  // Get transactions from BSCScan
  const getTransactions = async (limit: number = 100): Promise<Transaction[]> => {
    if (!walletAddress || !isApiKeyConfigured) return [];
    
    try {
      const transactions = await bscScanService.getTokenTransactions(
        walletAddress,
        undefined, // Get all token transactions
        currentNetwork,
        limit
      );
      return transactions;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  };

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
    // 1. Disconnect from wallet provider (MetaMask/etc)
    if (typeof window !== 'undefined' && window.ethereum) {
      // Some wallets support disconnect method
      if (window.ethereum.disconnect) {
        try {
          window.ethereum.disconnect();
        } catch (error) {
          console.log('Wallet disconnect method not available');
        }
      }
    }
    
    // 2. Clear ALL React state variables
    setWalletAddress(null);
    setProvider(null);
    setIsConnecting(false);
    setShowWalletModal(false);
    
    // Clear BSCScan state
    setBnbBalance(null);
    setTokenBalances([]);
    setIsLoadingBalances(false);
    
    // Clear contract state
    setReferralData(null);
    setIsLoadingContract(false);
    setIsContractInitialized(false);
    setIsClaimingAirdrop(false);
    setIsClaimingComm(false);
    
    // Clear database referral state
    setDbReferralCount(null);
    setIsLoadingDbReferrals(false);
    
    // 3. Clear localStorage session data
    localStorage.removeItem('verifiedEmail');
    if (localStorage.getItem('walletconnect')) {
      localStorage.removeItem('walletconnect');
    }
    // Clear any other wallet-related localStorage items
    Object.keys(localStorage).forEach(key => {
      if (key.includes('wallet') || key.includes('metamask') || key.includes('trust')) {
        localStorage.removeItem(key);
      }
    });
    
    console.log('✅ Wallet session completely disconnected');
    
    // 4. Redirect to external URL
    window.location.href = 'https://memestake.io/';
  };


  // Refresh database referral data
  const refreshDbReferralData = async () => {
    // Use connected wallet address or default test address for demo
    const addressToCheck = walletAddress || '0xe9a9a15be983a41adb1859e11cf20257c2dbe532';
    
    if (!addressToCheck) {
      setDbReferralCount(null);
      return;
    }
    
    setIsLoadingDbReferrals(true);
    
    try {
      console.log(`🔍 Fetching referral count for address: ${addressToCheck}`);
      const response = await fetch(`/api/referrals/count/${addressToCheck}`);
      if (response.ok) {
        const data = await response.json();
        setDbReferralCount(data.referralCount);
        console.log(`📊 Database referral count for ${addressToCheck}:`, data.referralCount);
      } else {
        console.error('Failed to fetch database referral count:', response.status);
        setDbReferralCount(0);
      }
    } catch (error) {
      console.error('Error fetching database referral count:', error);
      setDbReferralCount(0);
    } finally {
      setIsLoadingDbReferrals(false);
    }
  };

  // Effect to refresh database referral data when wallet changes or on load
  useEffect(() => {
    // Always fetch referral data (use connected wallet or default test address)
    refreshDbReferralData();
  }, [walletAddress]);

  const value: WalletContextType = {
    walletAddress,
    isConnected,
    isConnecting,
    connectWallet,
    disconnectWallet,
    provider,
    showWalletModal,
    setShowWalletModal,
    // Network management
    currentNetwork,
    setCurrentNetwork,
    switchNetwork,
    // BSCScan integration
    bnbBalance,
    tokenBalances,
    isLoadingBalances,
    refreshBalances,
    getTransactions,
    isApiKeyConfigured,
    // Contract integration
    referralData,
    isLoadingContract,
    refreshContractData,
    isContractInitialized,
    // Database referral data
    dbReferralCount,
    isLoadingDbReferrals,
    refreshDbReferralData,
    // Claim functions
    claimAirdrop,
    claimComm,
    isClaimingAirdrop,
    isClaimingComm,
    // Manual refresh
    forceRefreshAccount,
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