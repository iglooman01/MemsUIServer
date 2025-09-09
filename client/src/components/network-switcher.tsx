import { useWallet } from "@/contexts/WalletContext";
import { BSCNetwork, BSC_NETWORKS } from "@/lib/bscscan";
import { ChevronDown, Wifi } from "lucide-react";
import { useState } from "react";

export function NetworkSwitcher() {
  const { currentNetwork, switchNetwork, isConnected } = useWallet();
  const [isOpen, setIsOpen] = useState(false);

  if (!isConnected) return null;

  const currentNetworkInfo = BSC_NETWORKS[currentNetwork];
  const networks = Object.values(BSCNetwork);

  const handleNetworkSwitch = async (network: BSCNetwork) => {
    await switchNetwork(network);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-400/10 hover:bg-yellow-400/20 border border-yellow-400/20 transition-colors"
        data-testid="button-network-switcher"
      >
        <Wifi className="w-4 h-4 text-yellow-400" />
        <span className="text-white text-sm font-medium">
          {currentNetworkInfo.name}
        </span>
        <ChevronDown className="w-4 h-4 text-yellow-400" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute top-full left-0 mt-1 w-48 bg-gray-900 rounded-lg border border-yellow-400/20 shadow-lg z-20">
            <div className="p-2">
              <div className="text-xs text-gray-400 font-medium px-2 py-1 mb-2">
                Select Network
              </div>
              {networks.map((network) => {
                const networkInfo = BSC_NETWORKS[network];
                const isActive = network === currentNetwork;
                
                return (
                  <button
                    key={network}
                    onClick={() => handleNetworkSwitch(network)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${
                      isActive 
                        ? 'bg-yellow-400/20 text-yellow-300' 
                        : 'hover:bg-white/5 text-white'
                    }`}
                    data-testid={`button-switch-${network}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        isActive ? 'bg-yellow-400' : 'bg-gray-600'
                      }`} />
                      <div>
                        <div className="text-sm font-medium">{networkInfo.name}</div>
                        <div className="text-xs text-gray-400">Chain ID: {networkInfo.chainId}</div>
                      </div>
                    </div>
                    {isActive && (
                      <div className="text-xs text-yellow-300 font-medium">Active</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}