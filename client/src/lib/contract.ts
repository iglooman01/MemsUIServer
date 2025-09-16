import { ethers, Contract, BrowserProvider } from "ethers";
import { BSCNetwork, BSC_NETWORKS } from "./bscscan";

// Contract configuration will be loaded dynamically from API
let REFERRAL_CONTRACT_ADDRESS: string | null = null;
let CONTRACT_NETWORK: string | null = null;

// Minimal ABI for the required functions
export const REFERRAL_CONTRACT_ABI = [
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "userReferrals",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "userReferralCol",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "userClaimable",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "referralPer",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "claimAirdrop",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "claimComm",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "defaultReferrer",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  }
];

export interface ReferralData {
  userReferrals: string;
  userReferralTokens: string;
  userClaimable: string;
  referralPer: string;
}

class ContractService {
  private contract: Contract | null = null;
  private provider: BrowserProvider | null = null;
  private contractAddress: string | null = null;
  
  // Retry utility with exponential backoff
  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        if (attempt === maxRetries) {
          throw error;
        }
        
        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.log(`Retry ${attempt}/${maxRetries} failed, waiting ${delay}ms:`, error?.message || error);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    throw new Error('Retry failed');
  }

  // Initialize the contract with provider
  async initialize(provider: BrowserProvider, network: BSCNetwork): Promise<void> {
    this.provider = provider;

    try {
      // Fetch contract configuration from API if not already loaded
      if (!REFERRAL_CONTRACT_ADDRESS) {
        const response = await fetch('/api/config/contract');
        if (!response.ok) {
          throw new Error('Failed to fetch contract configuration');
        }
        const config = await response.json();
        REFERRAL_CONTRACT_ADDRESS = config.address;
        CONTRACT_NETWORK = config.network;
        
        if (!REFERRAL_CONTRACT_ADDRESS) {
          throw new Error('Contract address not available from server');
        }
      }
      
      // Verify contract exists at address with retry logic
      try {
        const contractCode = await this.retryWithBackoff(
          () => provider.getCode(REFERRAL_CONTRACT_ADDRESS!),
          3,
          1000
        );
        
        if (contractCode === '0x') {
          console.warn(`⚠️ No contract code found at address: ${REFERRAL_CONTRACT_ADDRESS}`);
          console.log('🔄 Proceeding without code verification (may be RPC issue)');
        } else {
          console.log('✅ Contract code verified successfully');
        }
      } catch (error: any) {
        console.warn('⚠️ Contract verification failed (RPC issue), proceeding anyway:', error?.message || error);
        // Don't throw here - continue with contract initialization
      }
      
      // Verify we're on the correct network with retry
      try {
        const currentNetwork = await this.retryWithBackoff(
          () => provider.getNetwork(),
          3,
          1000
        );
        
        const expectedChainId = CONTRACT_NETWORK === 'mainnet' ? 56 : 97; // BSC mainnet : testnet
        
        if (Number(currentNetwork.chainId) !== expectedChainId) {
          console.warn(`⚠️ Network mismatch. Expected chain ID ${expectedChainId}, got ${currentNetwork.chainId}`);
          console.log('🔄 Proceeding anyway (user may need to switch networks)');
        } else {
          console.log('✅ Network verification successful');
        }
      } catch (error: any) {
        console.warn('⚠️ Network verification failed (RPC issue), proceeding anyway:', error?.message || error);
        // Don't throw here - let user handle network switching if needed
      }
      
      this.contractAddress = REFERRAL_CONTRACT_ADDRESS;
      this.contract = new ethers.Contract(
        REFERRAL_CONTRACT_ADDRESS,
        REFERRAL_CONTRACT_ABI,
        provider
      );
      
      console.log(`✅ Contract initialized for ${CONTRACT_NETWORK} network at ${REFERRAL_CONTRACT_ADDRESS}`);
    } catch (error) {
      console.error("Error initializing contract:", error);
      throw error;
    }
  }

  // Get referral data for a specific address
  async getReferralData(walletAddress: string): Promise<ReferralData> {
    if (!this.contract) {
      throw new Error("Contract not initialized. Please connect wallet first.");
    }

    try {
      // Try to call core functions with individual error handling
      let userReferrals = "0";
      let userReferralCol = "0";
      let userClaimable = "0";
      let referralPer = "0";

      try {
        userReferrals = await this.retryWithBackoff(
          () => this.contract!.userReferrals(walletAddress).then(result => result.toString()),
          2,
          500
        );
      } catch (error: any) {
        console.log("userReferrals function failed, defaulting to 0:", error?.message || error);
      }

      try {
        userReferralCol = await this.retryWithBackoff(
          () => this.contract!.userReferralCol(walletAddress).then(result => result.toString()),
          2,
          500
        );
      } catch (error: any) {
        console.log("userReferralCol function failed, defaulting to 0:", error?.message || error);
      }

      try {
        userClaimable = (await this.contract.userClaimable(walletAddress)).toString();
      } catch (error: any) {
        console.log("userClaimable function failed, defaulting to 0:", error?.message || error);
      }

      try {
        referralPer = (await this.contract.referralPer(walletAddress)).toString();
      } catch (error: any) {
        console.log("referralPer function failed, defaulting to 0:", error?.message || error);
      }

      const result = {
        userReferrals,
        userReferralTokens: userReferralCol,
        userClaimable,
        referralPer
      };
      
      console.log("Contract data assembled with fallbacks:", result);
      return result;
    } catch (error) {
      console.error("Error fetching referral data:", error);
      // Return default values instead of throwing
      return {
        userReferrals: "0",
        userReferralTokens: "0",
        userClaimable: "0",
        referralPer: "0"
      };
    }
  }

  // Get user referrals count
  async getUserReferrals(walletAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error("Contract not initialized");
    }

    try {
      const result = await this.contract.userReferrals(walletAddress);
      return result.toString();
    } catch (error) {
      console.error("Error fetching user referrals:", error);
      throw error;
    }
  }

  // Get user referral tokens
  async getUserReferralTokens(walletAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error("Contract not initialized");
    }

    try {
      const result = await this.contract.userReferralCol(walletAddress);
      return result.toString();
    } catch (error) {
      console.error("Error fetching user referral tokens:", error);
      throw error;
    }
  }

  // Get user claimable amount
  async getUserClaimable(walletAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error("Contract not initialized");
    }

    try {
      const result = await this.contract.userClaimable(walletAddress);
      return result.toString();
    } catch (error) {
      console.log("userClaimable function not available or failed, defaulting to 0");
      return "0";
    }
  }

  // Get default referrer from smart contract
  async getDefaultReferrer(): Promise<string> {
    if (!this.contract) {
      throw new Error("Contract not initialized");
    }

    try {
      const result = await this.contract.defaultReferrer();
      return result.toString();
    } catch (error) {
      console.log("defaultReferrer function not available or failed, returning empty string");
      return "";
    }
  }

  // Get user referral percentage
  async getReferralPer(walletAddress: string): Promise<string> {
    if (!this.contract) {
      throw new Error("Contract not initialized");
    }

    try {
      const result = await this.contract.referralPer(walletAddress);
      return result.toString();
    } catch (error) {
      console.log("referralPer function not available or failed, defaulting to 0");
      return "0";
    }
  }

  // Check if contract is properly initialized
  isInitialized(): boolean {
    return this.contract !== null && this.provider !== null;
  }

  // Get contract address
  getContractAddress(): string {
    return this.contractAddress || 'Not initialized';
  }

  // Claim airdrop tokens
  async claimAirdrop(): Promise<ethers.TransactionResponse> {
    if (!this.contract || !this.provider) {
      throw new Error("Contract not initialized");
    }

    try {
      const signer = await this.provider.getSigner();
      const contractWithSigner = this.contract.connect(signer);
      
      const tx = await contractWithSigner.getFunction("claimAirdrop")();
      console.log("Claim airdrop transaction submitted:", tx.hash);
      
      return tx;
    } catch (error) {
      console.error("Error claiming airdrop:", error);
      throw error;
    }
  }

  // Claim commission/referral rewards
  async claimComm(): Promise<ethers.TransactionResponse> {
    if (!this.contract || !this.provider) {
      throw new Error("Contract not initialized");
    }

    try {
      const signer = await this.provider.getSigner();
      const contractWithSigner = this.contract.connect(signer);
      
      const tx = await contractWithSigner.getFunction("claimComm")();
      console.log("Claim commission transaction submitted:", tx.hash);
      
      return tx;
    } catch (error) {
      console.error("Error claiming commission:", error);
      throw error;
    }
  }

  // Format large numbers with proper decimals
  formatTokenAmount(amount: string, decimals: number = 18): string {
    const divisor = Math.pow(10, decimals);
    const formattedAmount = (parseFloat(amount) / divisor).toFixed(6);
    return parseFloat(formattedAmount).toString();
  }
}

export const contractService = new ContractService();