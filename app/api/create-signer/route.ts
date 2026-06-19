import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { base } from "viem/chains";

const publicClient = createPublicClient({
  chain: base,
  transport: http(process.env.BASE_RPC_URL || "https://mainnet.base.org"),
});

const idRegistryAbi = [
  {
    inputs: [{ name: "custody", type: "address" }],
    name: "idOf",
    outputs: [{ name: "fid", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

const ID_REGISTRY_ADDRESS = "0x00000000Fc6c5F01Fc30151999387Bb99A9f489B";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { custodyAddress, action } = body;

    if (!custodyAddress || !/^0x[a-fA-F0-9]{40}$/.test(custodyAddress)) {
      return NextResponse.json(
import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";

const chainConfig = process.env.BASE_NETWORK === "sepolia" ? baseSepolia : base;
const rpcUrl = process.env.BASE_RPC_URL || (process.env.BASE_NETWORK === "sepolia" ? "https://sepolia.base.org" : "https://mainnet.base.org");

const publicClient = createPublicClient({
  chain: chainConfig,
  transport: http(rpcUrl),
});

const idRegistryAbi = [
  {
    inputs: [{ name: "custody", type: "address" }],
    name: "idOf",
    outputs: [{ name: "fid", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

const ID_REGISTRY = "0x00000000Fc6c5F01Fc30151999387Bb99A9f489B";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { custodyAddress, action } = body;

    if (!custodyAddress || !/^0x[a-fA-F0-9]{40}$/.test(custodyAddress)) {
      return NextResponse.json(
        { success: false, error: "Invalid custody address", code: 400 },
        { status: 400 }
      );
    }

    switch (action) {
      case "lookup-fid": {
        try {
          const fid = await publicClient.readContract({
            address: ID_REGISTRY,
            abi: idRegistryAbi,
            functionName: "idOf",
            args: [custodyAddress as `0x${string}`],
          });
          
          if (fid === 0n) {
            return NextResponse.json({
              success: false,
              error: "No FID found for this custody address",
              code: 404,
              note: "Address not registered on Farcaster"
            }, { status: 404 });
          }
          
          return NextResponse.json({ 
            success: true, 
            fid: Number(fid),
            source: "on-chain",
            network: process.env.BASE_NETWORK || "mainnet"
          });
        } catch (err: any) {
          console.error("[IdRegistry] Error:", err);
          return NextResponse.json({
            success: false,
            error: "On-chain FID lookup failed",
            code: 500,
            details: err.shortMessage || err.message,
            fallback: "Manual FID input required"
          }, { status: 500 });
        }
      }

      case "create-signer": {
        const signer = {
          custodyAddress,
          createdAt: Date.now(),
          mock: true
        };

        return NextResponse.json({
          success: true,
          signer,
          mock: true,
          message: "Mock signer created. Upgrade to live mode for production."
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: "Unknown action", code: 400 },
          { status: 400 }
        );
    }

  } catch (err: any) {
    console.error("[create-signer] Unhandled error:", err);
    return NextResponse.json({
      success: false,
      error: "Internal error caught",
      code: 500,
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    }, { status: 500 });
  }
}
x        { success: false, error: "Invalid custody address", code: 400 },
        { status: 400 }
      );
    }

    switch (action) {
      case "lookup-fid": {
        try {
          const fid = await publicClient.readContract({
            address: ID_REGISTRY_ADDRESS,
            abi: idRegistryAbi,
            functionName: "idOf",
            args: [custodyAddress as `0x${string}`],
          });
          
          return NextResponse.json({ 
            success: true, 
            fid: Number(fid),
            source: "on-chain"
          });
        } catch (err: any) {
          return NextResponse.json({
            success: false,
            error: "On-chain FID lookup failed",
            code: 500,
            fallback: "Manual FID input required"
          }, { status: 500 });
        }
      }

      case "create-signer": {
        const signer = {
          custodyAddress,
          createdAt: Date.now(),
          mock: true
        };

        return NextResponse.json({
          success: true,
          signer,
          mock: true,
          message: "Mock signer created. Upgrade to live mode for production."
        });
      }

      default:
        return NextResponse.json(
          { success: false, error: "Unknown action", code: 400 },
          { status: 400 }
        );
    }

  } catch (err: any) {
    console.error("[create-signer] Unhandled error:", err);
    return NextResponse.json({
      success: false,
      error: "Internal error caught",
      code: 500,
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    }, { status: 500 });
  }
}
x
l
