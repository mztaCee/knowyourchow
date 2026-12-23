
import { Networks, rpc } from '@stellar/stellar-sdk'

// KnowYourChow Soroban configuration
export const STELLAR_NETWORK = Networks.TESTNET

export const STELLAR_RPC_URL =
  'https://soroban-testnet.stellar.org'

export const STELLAR_CONTRACT_ID =
  import.meta.env.VITE_STELLAR_CONTRACT_ID

// Connect to Stellar's Soroban Testnet RPC service
export const sorobanServer = new rpc.Server(STELLAR_RPC_URL)

// Check that the contract ID is configured
if (!STELLAR_CONTRACT_ID) {
  throw new Error('Missing Stellar contract ID in .env.local')
}

export async function testSorobanConnection() {
  try {
    const health = await sorobanServer.getHealth()

    console.log('Soroban Testnet connection successful:', health)

    return health
  } catch (error) {
    console.error('Soroban Testnet connection failed:', error)
    throw error
  }
}
