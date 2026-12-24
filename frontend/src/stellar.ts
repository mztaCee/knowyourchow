
import { Networks, rpc } from '@stellar/stellar-sdk'
import {
  requestAccess,
  getNetwork,
  signTransaction,
  signAuthEntry,
} from '@stellar/varial-sdk'
import { Client } from './generated/src/client'


// KnowYourChow Soroban configuration
export const STELLAR_NETWORK = Networks.TESTNET

export const STELLAR_RPC_URL =
  'https://soroban-testnet.stellar.org'

export const STELLAR_CONTRACT_ID =
  import.meta.env.VITE_STELLAR_CONTRACT_ID
  console.log('Contract ID:', JSON.stringify(STELLAR_CONTRACT_ID))
console.log('Contract ID length:', STELLAR_CONTRACT_ID?.length)

// Connect to Stellar's Soroban Testnet RPC service
export const sorobanServer = new rpc.Server(STELLAR_RPC_URL)
export function getContractClient(publicKey: string) {
  return new Client({
    contractId: STELLAR_CONTRACT_ID,
    networkPassphrase: Networks.TESTNET,
    rpcUrl: STELLAR_RPC_URL,
    publicKey,
    signTransaction: varialSignTransaction,
  })
}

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

export interface BatchFingerprintData {
  id: string
  product: string
  farmer_name: string
  farm_location: string
  quantity: number
  harvest_date: string
  destination: string
}

export async function generateBatchHash(
  batch: BatchFingerprintData
): Promise<Uint8Array> {
  // Arrange fields in a fixed order for consistent hashing.
  const canonicalBatch = JSON.stringify({
    id: batch.id,
    product: batch.product,
    farmer_name: batch.farmer_name,
    farm_location: batch.farm_location,
    quantity: batch.quantity,
    harvest_date: batch.harvest_date,
    destination: batch.destination,
  })

  // Convert the batch data into bytes.
  const encodedData = new TextEncoder().encode(canonicalBatch)

  // Generate the SHA-256 fingerprint.
  const hashBuffer = await crypto.subtle.digest('SHA-256', encodedData)

  return new Uint8Array(hashBuffer)
}
export async function connectVarialWallet(): Promise<string> {
  const { address, error } = await requestAccess()

  if (error) {
    throw new Error(error.message || 'Wallet connection failed')
  }

  if (!address) {
    throw new Error('No wallet address returned')
  }

  const { network, error: networkError } = await getNetwork()

  if (networkError) {
    throw new Error(networkError.message || 'Could not check wallet network')
  }

  if (network !== 'TESTNET') {
    throw new Error('Please switch your Varial wallet to Stellar Testnet')
  }

  return address
}
export async function readBatchHash(batchId: string) {
  const { result, isReadCall } =
    await sorobanServer.queryContract<Uint8Array | null>(
      STELLAR_CONTRACT_ID,
      'get_batch_hash',
      { batch_id: batchId },
      Networks.TESTNET
    )

  return {
    hash: result ? Array.from(result)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('') : null,
    isReadCall,
  }
}
export async function varialSignTransaction(xdr: string) {
  const { signedTxXdr, error } = await signTransaction(xdr, {
    networkPassphrase: Networks.TESTNET,
  })

  if (error) {
    throw new Error(error.message || 'Transaction signing failed')
  }

  if (!signedTxXdr) {
    throw new Error('Varial did not return a signed transaction')
  }

  return { signedTxXdr }
}

export async function varialSignAuthEntry(authEntry: string) {
  const { signedAuthEntry, error } = await signAuthEntry(authEntry, {
    networkPassphrase: Networks.TESTNET,
  })

  if (error) {
    throw new Error(error.message || 'Authorization signing failed')
  }

  if (!signedAuthEntry) {
    throw new Error('Varial did not return a signed authorization entry')
  }

  return { signedAuthEntry }
}
export async function registerBatchOnChain(
  batch: BatchFingerprintData,
  adminAddress: string
) {
  // Generate the batch fingerprint.
  const batchHash = await generateBatchHash(batch)

  // Prepare the Soroban contract transaction.
 const contractClient = getContractClient(adminAddress)

  const transaction = await contractClient.register_batch({
    admin: adminAddress,
    batch_id: batch.id,
    batch_hash: batchHash,
  })

  // Simulate the transaction before requesting signatures.
  await transaction.simulate()


  // Sign and submit the transaction.
  const result = await transaction.signAndSend({
    signTransaction: varialSignTransaction,
  })

  return {
    result,
    batchHash: Array.from(batchHash)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join(''),
  }
}