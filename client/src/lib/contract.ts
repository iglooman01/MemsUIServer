import { ethers, Contract, BrowserProvider } from "ethers";
import { BSCNetwork, BSC_NETWORKS } from "./bscscan";

// Contract address on BSC Testnet
export const REFERRAL_CONTRACT_ADDRESS = "0x90950A338595dD5438F71839f01a882632a54587";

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
  }
];

export interface ReferralData {
  userReferrals: string;
  userReferralTokens: string;
}

class ContractService {
  private contract: Contract | null = null;
  private provider: BrowserProvider | null = null;

  // Initialize the contract with provider
  async initialize(provider: BrowserProvider, network: BSCNetwork): Promise<void> {
    this.provider = provider;
    
    // Ensure we're on the correct network (BSC Testnet)
    if (network !== BSCNetwork.TESTNET) {
      throw new Error("Contract is deployed on BSC Testnet. Please switch to testnet.");
    }

    try {
      this.contract = new ethers.Contract(
        REFERRAL_CONTRACT_ADDRESS,
        REFERRAL_CONTRACT_ABI,
        provider
      );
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
      // Call both functions in parallel for better performance
      const [userReferrals, userReferralCol] = await Promise.all([
        this.contract.userReferrals(walletAddress),
        this.contract.userReferralCol(walletAddress)
      ]);

      return {
        userReferrals: userReferrals.toString(),
        userReferralTokens: userReferralCol.toString()
      };
    } catch (error) {
      console.error("Error fetching referral data:", error);
      throw error;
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

  // Check if contract is properly initialized
  isInitialized(): boolean {
    return this.contract !== null && this.provider !== null;
  }

  // Get contract address
  getContractAddress(): string {
    return REFERRAL_CONTRACT_ADDRESS;
  }

  // Format large numbers with proper decimals
  formatTokenAmount(amount: string, decimals: number = 18): string {
    const divisor = Math.pow(10, decimals);
    const formattedAmount = (parseFloat(amount) / divisor).toFixed(6);
    return parseFloat(formattedAmount).toString();
  }
}

export const contractService = new ContractService();