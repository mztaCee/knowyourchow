
import { useState } from 'react'
import {
  isConnected,
  requestAccess,
  disconnect,
} from '@stellar/varial-sdk'
import { readBatchHash, generateBatchHash } from './stellar'
import { supabase } from './supabase'

type WalletConnectProps = {
  onAddressChange: (address: string | null) => void
}

function WalletConnect({ onAddressChange }: WalletConnectProps) {
  const [address, setAddress] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [batchId, setBatchId] = useState('')
  const [readResult, setReadResult] = useState('')

  async function connectWallet() {
    setLoading(true)
    setMessage('')

    try {
      const connection = await isConnected()

      if (connection.error) {
        throw new Error(connection.error.message)
      }

      if (!connection.isConnected) {
        throw new Error('Varial extension not detected. Please unlock Varial.')
      }

      const access = await requestAccess()

      if (access.error) {
        throw new Error(access.error.message)
      }

      if (!access.address) {
        throw new Error('No wallet address was returned.')
      }

      setAddress(access.address)
      onAddressChange(access.address)
      setMessage('Varial wallet connected successfully.')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Wallet connection failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function disconnectWallet() {
    setLoading(true)

    try {
      const result = await disconnect()

      if (result.error) {
        throw new Error(result.error.message)
      }

      setAddress(null)
      onAddressChange(null)
      setMessage('Wallet disconnected.')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not disconnect wallet.'
      )
    } finally {
      setLoading(false)
    }
  }

 async function checkBatch() {
  setLoading(true)
  setReadResult('')

  try {
    const enteredBatchId = batchId.trim()

    // 1. Retrieve the latest batch from Supabase.
    const { data: batch, error } = await supabase
      .from('batches')
      .select('*')
      .eq('id', enteredBatchId)
      .maybeSingle()

    if (error) {
      throw new Error(`Supabase error: ${error.message}`)
    }

    if (!batch) {
      setReadResult('Batch not found in Supabase.')
      return
    }

    // 2. Retrieve the stored fingerprint from Stellar.
    const blockchainResult = await readBatchHash(enteredBatchId)

    if (!blockchainResult.hash) {
      setReadResult('No fingerprint registered for this batch on Stellar.')
      return
    }

    // 3. Generate a fresh fingerprint from the Supabase record.
    const currentBatchHash = await generateBatchHash({
      id: batch.id,
      product: batch.product,
      farmer_name: batch.farmer_name,
      farm_location: batch.farm_location,
      quantity: Number(batch.quantity),
      harvest_date: batch.harvest_date,
      destination: batch.destination,
    })

    // 4. Convert the generated fingerprint into hexadecimal.
    const generatedHash = Array.from(currentBatchHash)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('')

    // 5. Compare both fingerprints.
    if (generatedHash === blockchainResult.hash) {
      setReadResult(
        `VERIFIED: Supabase batch data matches the Stellar fingerprint.\nHash: ${generatedHash}`
      )
    } else {
      setReadResult(
        `VERIFICATION FAILED: Supabase batch data does not match the Stellar fingerprint.\nSupabase hash: ${generatedHash}\nStellar hash: ${blockchainResult.hash}`
      )
    }
  } catch (error) {
    setReadResult(
      error instanceof Error ? error.message : 'Verification failed.'
    )
  } finally {
    setLoading(false)
  }
}

  return (
    <section className="panel wallet-panel">
      <h3>Stellar Wallet</h3>

      {address ? (
        <>
          <p>Connected wallet:</p>

<div className="wallet-address-container">
  <p className="wallet-address">{address}</p>

  <button
    type="button"
    onClick={async () => {
      try {
        await navigator.clipboard.writeText(address)
        setMessage('Wallet address copied successfully.')
      } catch {
        setMessage('Could not copy wallet address.')
      }
    }}
  >
    Copy Address
  </button>
</div>

<button
  type="button"
  onClick={disconnectWallet}
            disabled={loading}
          >
            Disconnect Wallet
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={connectWallet}
          disabled={loading}
        >
          {loading ? 'Connecting...' : 'Connect Varial Wallet'}
        </button>
      )}

      {message && (
        <p role="status" aria-live="polite" aria-atomic="true">
          {message}
        </p>
      )}
      {address && (
  <>
    <h4>Check On-Chain Batch</h4>
    <label className="dashboard-visually-hidden" htmlFor="wallet-batch-id">
      Batch ID to check on-chain
    </label>
    <input
      id="wallet-batch-id"
      value={batchId}
      onChange={(e) => setBatchId(e.target.value)}
      placeholder="Enter batch ID"
    />
    <button
      type="button"
      onClick={checkBatch}
      disabled={loading || !batchId.trim()}
    >
      Check Blockchain
    </button>
   {readResult && (
  <div
     role="status"
     aria-live="polite"
     aria-atomic="true"
    className={`verification-result ${
      readResult.startsWith('VERIFIED:')
        ? 'verification-success'
        : readResult.startsWith('VERIFICATION FAILED:')
          ? 'verification-failed'
          : 'verification-info'
    }`}
  >
    <p>{readResult}</p>
  </div>
)}
  </>
)}
    </section>
  )
}


export default WalletConnect
