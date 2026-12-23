
import { useState } from 'react'
import {
  isConnected,
  requestAccess,
  disconnect,
} from '@stellar/varial-sdk'

function WalletConnect() {
  const [address, setAddress] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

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
      setMessage('Wallet disconnected.')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Could not disconnect wallet.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="panel">
      <h3>Stellar Wallet</h3>

      {address ? (
        <>
          <p>Connected wallet:</p>
          <p>{address}</p>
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

      {message && <p>{message}</p>}
    </section>
  )
}

export default WalletConnect
