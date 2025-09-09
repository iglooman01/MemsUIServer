// BSCScan API service for both mainnet and testnet
export enum BSCNetwork {
  MAINNET = 'mainnet',
  TESTNET = 'testnet'
}

export const BSC_NETWORKS = {
  [BSCNetwork.MAINNET]: {
    name: 'BSC Mainnet',
    chainId: 56,
    rpcUrl: 'https://bsc-dataseed1.binance.org',
    explorerUrl: 'https://bscscan.com',
    apiUrl: 'https://api.bscscan.com/api',
    symbol: 'BNB'
  },
  [BSCNetwork.TESTNET]: {
    name: 'BSC Testnet',
    chainId: 97,
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545',
    explorerUrl: 'https://testnet.bscscan.com',
    apiUrl: 'https://api-testnet.bscscan.com/api',
    symbol: 'tBNB'
  }
} as const;

export interface TokenBalance {
  tokenName: string;
  tokenSymbol: string;
  tokenDecimal: string;
  balance: string;
  contractAddress: string;
}

export interface Transaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  contractAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimal: string;
  transactionIndex: string;
  gas: string;
  gasPrice: string;
  gasUsed: string;
  confirmations: string;
}

export interface TokenInfo {
  contractAddress: string;
  tokenName: string;
  tokenSymbol: string;
  divisor: string;
  tokenType: string;
  totalSupply: string;
  blueCheckmark: string;
  description: string;
  website: string;
  email: string;
  blog: string;
  reddit: string;
  slack: string;
  facebook: string;
  twitter: string;
  bitcointalk: string;
  github: string;
  telegram: string;
  wechat: string;
  linkedin: string;
  discord: string;
  whitepaper: string;
  tokenPriceUSD: string;
}

class BSCScanService {
  private apiKey: string | null = null;

  constructor() {
    // Get API key from environment variable
    this.apiKey = import.meta.env.VITE_BSCSCAN_API_KEY || null;
  }

  private async makeRequest(network: BSCNetwork, params: Record<string, string>): Promise<any> {
    const baseUrl = BSC_NETWORKS[network].apiUrl;
    const url = new URL(baseUrl);
    
    // Add API key if available
    if (this.apiKey) {
      params.apikey = this.apiKey;
    }
    
    // Add all parameters to URL
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    try {
      const response = await fetch(url.toString());
      const data = await response.json();
      
      if (data.status === '0' && data.message !== 'OK') {
        throw new Error(data.result || data.message || 'BSCScan API error');
      }
      
      return data.result;
    } catch (error) {
      console.error('BSCScan API error:', error);
      throw error;
    }
  }

  // Get BNB balance for an address
  async getBNBBalance(address: string, network: BSCNetwork = BSCNetwork.MAINNET): Promise<string> {
    const params = {
      module: 'account',
      action: 'balance',
      address: address,
      tag: 'latest'
    };
    
    const balance = await this.makeRequest(network, params);
    return balance;
  }

  // Get token balance for a specific contract
  async getTokenBalance(
    address: string, 
    contractAddress: string, 
    network: BSCNetwork = BSCNetwork.MAINNET
  ): Promise<string> {
    const params = {
      module: 'account',
      action: 'tokenbalance',
      contractaddress: contractAddress,
      address: address,
      tag: 'latest'
    };
    
    const balance = await this.makeRequest(network, params);
    return balance;
  }

  // Get all token balances for an address
  async getTokenBalances(address: string, network: BSCNetwork = BSCNetwork.MAINNET): Promise<TokenBalance[]> {
    const params = {
      module: 'account',
      action: 'tokentx',
      address: address,
      startblock: '0',
      endblock: '999999999',
      page: '1',
      offset: '100',
      sort: 'asc'
    };
    
    const transactions = await this.makeRequest(network, params);
    
    // Extract unique tokens and get their current balances
    const tokenAddresses = new Set<string>();
    transactions.forEach((tx: Transaction) => {
      if (tx.contractAddress) {
        tokenAddresses.add(tx.contractAddress);
      }
    });

    const balances: TokenBalance[] = [];
    for (const contractAddress of Array.from(tokenAddresses)) {
      try {
        const balance = await this.getTokenBalance(address, contractAddress, network);
        const tokenInfo = transactions.find((tx: Transaction) => 
          tx.contractAddress.toLowerCase() === contractAddress.toLowerCase()
        );
        
        if (tokenInfo && balance !== '0') {
          balances.push({
            tokenName: tokenInfo.tokenName,
            tokenSymbol: tokenInfo.tokenSymbol,
            tokenDecimal: tokenInfo.tokenDecimal,
            balance: balance,
            contractAddress: contractAddress
          });
        }
      } catch (error) {
        console.warn(`Failed to get balance for token ${contractAddress}:`, error);
      }
    }
    
    return balances;
  }

  // Get token transactions for an address
  async getTokenTransactions(
    address: string, 
    contractAddress?: string, 
    network: BSCNetwork = BSCNetwork.MAINNET,
    limit: number = 100
  ): Promise<Transaction[]> {
    const params: Record<string, string> = {
      module: 'account',
      action: 'tokentx',
      address: address,
      startblock: '0',
      endblock: '999999999',
      page: '1',
      offset: limit.toString(),
      sort: 'desc'
    };
    
    if (contractAddress) {
      params.contractaddress = contractAddress;
    }
    
    const transactions = await this.makeRequest(network, params);
    return transactions;
  }

  // Get normal transactions for an address
  async getNormalTransactions(
    address: string, 
    network: BSCNetwork = BSCNetwork.MAINNET,
    limit: number = 100
  ): Promise<any[]> {
    const params = {
      module: 'account',
      action: 'txlist',
      address: address,
      startblock: '0',
      endblock: '999999999',
      page: '1',
      offset: limit.toString(),
      sort: 'desc'
    };
    
    const transactions = await this.makeRequest(network, params);
    return transactions;
  }

  // Get token information
  async getTokenInfo(contractAddress: string, network: BSCNetwork = BSCNetwork.MAINNET): Promise<TokenInfo | null> {
    try {
      const params = {
        module: 'token',
        action: 'tokeninfo',
        contractaddress: contractAddress
      };
      
      const tokenInfo = await this.makeRequest(network, params);
      return tokenInfo[0] || null;
    } catch (error) {
      console.warn(`Failed to get token info for ${contractAddress}:`, error);
      return null;
    }
  }

  // Format balance with decimals
  formatTokenBalance(balance: string, decimals: string | number): string {
    const divisor = Math.pow(10, Number(decimals));
    const formattedBalance = (Number(balance) / divisor).toFixed(6);
    return parseFloat(formattedBalance).toString();
  }

  // Get network info
  getNetworkInfo(network: BSCNetwork) {
    return BSC_NETWORKS[network];
  }

  // Check if API key is configured
  isApiKeyConfigured(): boolean {
    return !!this.apiKey;
  }
}

export const bscScanService = new BSCScanService();