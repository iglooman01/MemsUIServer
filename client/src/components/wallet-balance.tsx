import { useEffect, useState } from "react";
import { useWallet } from "@/contexts/WalletContext";
import { bscScanService } from "@/lib/bscscan";
import { Wallet, RefreshCw, ExternalLink, AlertCircle } from "lucide-react";

export function WalletBalance() {
  const { 
    isConnected, 
    walletAddress, 
    bnbBalance, 
    tokenBalances, 
    isLoadingBalances, 
    refreshBalances,
    currentNetwork,
    getTransactions,
    isApiKeyConfigured 
  } = useWallet();

  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [isLoadingTx, setIsLoadingTx] = useState(false);

  useEffect(() => {
    if (isConnected && walletAddress && isApiKeyConfigured) {
      loadTransactions();
    }
  }, [isConnected, walletAddress, isApiKeyConfigured, currentNetwork]);

  const loadTransactions = async () => {
    setIsLoadingTx(true);
    try {
      const transactions = await getTransactions(5); // Get last 5 transactions
      setRecentTransactions(transactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoadingTx(false);
    }
  };

  const formatBalance = (balance: string, decimals: string | number) => {
    return bscScanService.formatTokenBalance(balance, decimals);
  };

  const formatBNBBalance = (balance: string) => {
    const bnbAmount = parseFloat(balance) / Math.pow(10, 18);
    return bnbAmount.toFixed(6);
  };

  const networkInfo = bscScanService.getNetworkInfo(currentNetwork);

  if (!isConnected) {
    return (
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center gap-3 text-gray-400">
          <Wallet className="w-5 h-5" />
          <span>Connect your wallet to view balances</span>
        </div>
      </div>
    );
  }

  if (!isApiKeyConfigured) {
    return (
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center gap-3 text-amber-400">
          <AlertCircle className="w-5 h-5" />
          <span>BSCScan API key required for balance display</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Balance Overview */}
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-yellow-400" />
            Wallet Balance
          </h3>
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded">
              {networkInfo.name}
            </div>
            <button
              onClick={refreshBalances}
              disabled={isLoadingBalances}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
              data-testid="button-refresh-balance"
            >
              <RefreshCw className={`w-4 h-4 text-yellow-400 ${isLoadingBalances ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {isLoadingBalances ? (
          <div className="space-y-3">
            <div className="animate-pulse bg-white/10 h-6 rounded"></div>
            <div className="animate-pulse bg-white/10 h-6 rounded"></div>
            <div className="animate-pulse bg-white/10 h-6 rounded"></div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* BNB Balance */}
            <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-black font-bold text-sm">
                  BNB
                </div>
                <div>
                  <div className="text-white font-medium">{networkInfo.symbol}</div>
                  <div className="text-xs text-gray-400">Native Token</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-semibold">
                  {bnbBalance ? formatBNBBalance(bnbBalance) : '0.000000'} {networkInfo.symbol}
                </div>
              </div>
            </div>

            {/* Token Balances */}
            {tokenBalances.length > 0 ? (
              tokenBalances.map((token, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                      {token.tokenSymbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-white font-medium">{token.tokenSymbol}</div>
                      <div className="text-xs text-gray-400">{token.tokenName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-semibold">
                      {formatBalance(token.balance, token.tokenDecimal)} {token.tokenSymbol}
                    </div>
                    <button
                      onClick={() => window.open(`${networkInfo.explorerUrl}/token/${token.contractAddress}`, '_blank')}
                      className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-1"
                    >
                      View Contract <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-400">
                No token balances found
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Recent Transactions</h3>
          <button
            onClick={loadTransactions}
            disabled={isLoadingTx}
            className="text-sm text-yellow-400 hover:text-yellow-300 transition-colors disabled:opacity-50"
            data-testid="button-refresh-transactions"
          >
            {isLoadingTx ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {isLoadingTx ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse bg-white/10 h-16 rounded-lg"></div>
            ))}
          </div>
        ) : recentTransactions.length > 0 ? (
          <div className="space-y-3">
            {recentTransactions.slice(0, 5).map((tx, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                    Tx
                  </div>
                  <div>
                    <div className="text-white font-medium">{tx.tokenSymbol || 'BNB'} Transfer</div>
                    <div className="text-xs text-gray-400">
                      {new Date(parseInt(tx.timeStamp) * 1000).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => window.open(`${networkInfo.explorerUrl}/tx/${tx.hash}`, '_blank')}
                  className="text-yellow-400 hover:text-yellow-300 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-400">
            No recent transactions found
          </div>
        )}
      </div>
    </div>
  );
}