import { useWallet } from "@/contexts/WalletContext";
import { BSCNetwork } from "@/lib/bscscan";
import { REFERRAL_CONTRACT_ADDRESS } from "@/lib/contract";
import { Users, Coins, RefreshCw, ExternalLink, AlertTriangle, Network } from "lucide-react";

export function ContractData() {
  const { 
    isConnected, 
    currentNetwork,
    referralData, 
    isLoadingContract, 
    refreshContractData,
    isContractInitialized,
    switchNetwork
  } = useWallet();

  if (!isConnected) {
    return (
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center gap-3 text-gray-400">
          <Users className="w-5 h-5" />
          <span>Connect your wallet to view referral data</span>
        </div>
      </div>
    );
  }

  // Show network warning if not on testnet
  if (currentNetwork !== BSCNetwork.TESTNET) {
    return (
      <div className="glass-effect rounded-2xl p-6 border border-orange-400/20 bg-gradient-to-br from-orange-400/5 to-red-400/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-orange-400">
            <AlertTriangle className="w-5 h-5" />
            <div>
              <div className="font-medium">Wrong Network</div>
              <div className="text-sm text-gray-400">Contract is deployed on BSC Testnet</div>
            </div>
          </div>
          <button
            onClick={() => switchNetwork(BSCNetwork.TESTNET)}
            className="px-4 py-2 bg-orange-400/20 hover:bg-orange-400/30 text-orange-400 rounded-lg transition-colors flex items-center gap-2"
            data-testid="button-switch-to-testnet"
          >
            <Network className="w-4 h-4" />
            Switch to Testnet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Contract Overview */}
      <div className="glass-effect rounded-2xl p-6 border border-yellow-400/20 bg-gradient-to-br from-yellow-400/5 to-amber-400/5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-yellow-400" />
            Referral Data
          </h3>
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded">
              BSC Testnet
            </div>
            <button
              onClick={refreshContractData}
              disabled={isLoadingContract || !isContractInitialized}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
              data-testid="button-refresh-contract"
            >
              <RefreshCw className={`w-4 h-4 text-yellow-400 ${isLoadingContract ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {!isContractInitialized ? (
          <div className="flex items-center gap-3 text-amber-400">
            <AlertTriangle className="w-5 h-5" />
            <span>Initializing contract connection...</span>
          </div>
        ) : isLoadingContract ? (
          <div className="space-y-3">
            <div className="animate-pulse bg-white/10 h-16 rounded-lg"></div>
            <div className="animate-pulse bg-white/10 h-16 rounded-lg"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Your Referrals */}
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-gray-400 text-sm">Your Referrals</div>
                  <div className="text-white text-2xl font-bold" data-testid="text-user-referrals">
                    {referralData ? referralData.userReferrals : '0'}
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500">Total number of referrals</div>
            </div>

            {/* Your Referral Tokens */}
            <div className="p-4 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <Coins className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-gray-400 text-sm">Your Referral Tokens</div>
                  <div className="text-white text-2xl font-bold" data-testid="text-referral-tokens">
                    {referralData ? referralData.userReferralTokens : '0'}
                  </div>
                </div>
              </div>
              <div className="text-xs text-gray-500">Tokens earned from referrals</div>
            </div>
          </div>
        )}

        {/* Contract Info */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">Contract Address:</span>
            <button
              onClick={() => window.open(`https://testnet.bscscan.com/address/${REFERRAL_CONTRACT_ADDRESS}`, '_blank')}
              className="text-yellow-400 hover:text-yellow-300 transition-colors flex items-center gap-1"
              data-testid="button-view-contract"
            >
              {REFERRAL_CONTRACT_ADDRESS.slice(0, 6)}...{REFERRAL_CONTRACT_ADDRESS.slice(-4)}
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}