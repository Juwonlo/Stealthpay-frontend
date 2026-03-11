import { createConfig, http, injected } from "wagmi";
import { arbitrumSepolia } from "wagmi/chains";
import { walletConnect } from "wagmi/connectors";

const walletConnectProjectId =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID ??
  import.meta.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ??
  "";

const walletConnectEnabled = walletConnectProjectId.trim().length > 0;

const connectors = [
  injected({ shimDisconnect: true }),
  ...(walletConnectEnabled
    ? [
        walletConnect({
          projectId: walletConnectProjectId,
          showQrModal: true,
        }),
      ]
    : []),
];

export const targetChain = arbitrumSepolia;
export const isWalletConnectEnabled = walletConnectEnabled;

export const wagmiConfig = createConfig({
  chains: [targetChain],
  connectors,
  transports: {
    [targetChain.id]: http(),
  },
});
