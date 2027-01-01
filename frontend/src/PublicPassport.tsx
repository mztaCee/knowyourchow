
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { readBatchHash, generateBatchHash } from './stellar'
import './App.css'
import ThemeToggle, { type Theme } from './ThemeToggle'

type Batch = {
  id: string
  product: string
  farmer_name: string
  farm_location: string
  quantity: number
  harvest_date: string
  destination: string
}

type SupplyChainEvent = {
  id: string
  actor: string
  location: string
  action: string
  occurred_at: string
}

export default function PublicPassport({
  batchId,
  theme,
  onToggleTheme,
}: {
  batchId: string
  theme: Theme
  onToggleTheme: () => void
}) {
  const [batch, setBatch] = useState<Batch | null>(null)
  const [events, setEvents] = useState<SupplyChainEvent[]>([])
  const [incidents, setIncidents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
const [verificationStatus, setVerificationStatus] = useState<
  'checking' | 'verified' | 'failed' | 'not_registered' | 'error'
>('checking')

const [verificationMessage, setVerificationMessage] = useState('')
const themeControl = (
  <div className="passport-theme-toolbar">
    <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
  </div>
)

  useEffect(() => {
    async function loadPassport() {
      setLoading(true)
      setError('')

      const { data: batchData, error: batchError } = await supabase
        .from('batches')
        .select('*')
        .eq('id', batchId)
        .maybeSingle()

      if (batchError || !batchData) {
        setError('Product batch not found.')
        setLoading(false)
        return
      }

      setBatch(batchData)

      const { data: eventData, error: eventError } = await supabase
        .from('supply_chain_events')
        .select('*')
        .eq('batch_id', batchId)
        .order('occurred_at', { ascending: true })

      if (eventError) {
        setError('Could not load the supply-chain history.')
      } else {
        setEvents(eventData ?? [])
      }

      const { data: incidentData, error: incidentError } = await supabase
  .from('public_incident_reports')
  .select('*')
  .eq('batch_id', batchId)
  .order('created_at', { ascending: false })

if (incidentError) {
  console.error('Could not load incident reports:', incidentError.message)
} else {
  setIncidents(incidentData ?? [])
}

      setLoading(false)
    }

    loadPassport()
  }, [batchId])

 useEffect(() => {
  if (!batch) return

  const currentBatch = batch
  let cancelled = false

  async function verifyOnStellar() {
    setVerificationStatus('checking')
    setVerificationMessage('Checking batch fingerprint on Stellar Testnet...')

    try {
      const blockchainResult = await readBatchHash(currentBatch.id)

      if (cancelled) return

      if (!blockchainResult.hash) {
        setVerificationStatus('not_registered')
        setVerificationMessage(
          'No blockchain fingerprint is registered for this batch.'
        )
        return
      }

      const currentHash = await generateBatchHash({
  id: currentBatch.id,
  product: currentBatch.product,
  farmer_name: currentBatch.farmer_name,
  farm_location: currentBatch.farm_location,
  quantity: Number(currentBatch.quantity),
  harvest_date: currentBatch.harvest_date,
  destination: currentBatch.destination,
})

      if (cancelled) return

      const generatedHash = Array.from(currentHash)
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('')

      if (generatedHash === blockchainResult.hash) {
        setVerificationStatus('verified')
        setVerificationMessage(
          'Batch information matches the fingerprint recorded on Stellar.'
        )
      } else {
        setVerificationStatus('failed')
        setVerificationMessage(
          'Batch information does not match the fingerprint recorded on Stellar. Do not rely on this record until it is investigated.'
        )
      }
    } catch (error) {
      if (cancelled) return

      console.error('Blockchain verification error:', error)
      setVerificationStatus('error')
      setVerificationMessage(
        'Unable to verify this batch on Stellar. Please try again later.'
      )
    }
  }

  verifyOnStellar()

  return () => {
    cancelled = true
  }
}, [batch])

  if (loading) {
    return (
      <main className="app-container public-passport-page">
        {themeControl}
        <p className="passport-loading">Loading product passport...</p>
      </main>
)
  }

  if (error || !batch) {
    return (
      <main className="app-container public-passport-page">
        {themeControl}
        <section className="passport-empty-state">
          <img
            src="/assets/kurch-logo.png"
            alt="KURCH"
            className="passport-logo"
          />
          <h2>Product not found</h2>
          <p>{error || 'This product batch could not be found.'}</p>
        </section>
      </main>
    )
  }

  return (
    <main className="app-container public-passport-page">
      {themeControl}
      <section className="panel batches-panel">
        <img
  src="/assets/kurch-logo.png"
  alt="KURCH"
  className="passport-logo"
/>
        <p>Public Food Product Passport</p>
        <section className="panel">
  <h2>Blockchain Verification</h2>

  {verificationStatus === 'checking' && (
    <p>⏳ {verificationMessage}</p>
  )}

  {verificationStatus === 'verified' && (
    <p>✅ Verified on Stellar Testnet</p>
  )}

  {verificationStatus === 'failed' && (
    <p>⚠️ Verification failed</p>
  )}

  {verificationStatus === 'not_registered' && (
    <p>ℹ️ Not registered on Stellar</p>
  )}

  {verificationStatus === 'error' && (
    <p>⚠️ Unable to verify</p>
  )}

  {verificationStatus !== 'checking' && (
    <p>{verificationMessage}</p>
  )}
</section>

{incidents.length > 0 && (
  <section className="panel incident-alert">
    <h2>⚠️ Food Safety Alert</h2>

    <p>
      One or more food-safety incidents have been reported
      for this batch.
    </p>

    {incidents.map((incident) => (
      <div key={incident.id}>
        <h3>{incident.incident_type}</h3>

        <p><strong>Status:</strong> {incident.status}</p>

        <p><strong>Location:</strong> {incident.location}</p>

        <p><strong>Description:</strong> {incident.description}</p>

        <p>
          <strong>Date reported:</strong>{' '}
          {new Date(incident.created_at).toLocaleString()}
        </p>
      </div>
    ))}

    <p>
      Note: An incident report is not proof of confirmed
      contamination. Check the current investigation status.
    </p>
  </section>
)}

        <h2>{batch.product}</h2>

        <p><strong>Batch ID:</strong> {batch.id}</p>
        <p><strong>Farmer:</strong> {batch.farmer_name}</p>
        <p><strong>Farm location:</strong> {batch.farm_location}</p>
        <p><strong>Quantity:</strong> {batch.quantity} kg</p>
        <p><strong>Harvest date:</strong> {batch.harvest_date}</p>
        <p><strong>Destination:</strong> {batch.destination}</p>

       <h2>Supply-chain journey</h2>

{events.length === 0 ? (
  <p className="timeline-empty">
    No supply-chain events recorded yet.
  </p>
) : (
  <div className="supply-timeline">
    {events.map((event, index) => (
      <article className="timeline-event" key={event.id}>
        <div className="timeline-marker">
          {index + 1}
        </div>

        <div className="timeline-content">
          <h3>{event.action}</h3>

          <p>
            <strong>Location:</strong> {event.location}
          </p>

          <p>
            <strong>Responsible:</strong> {event.actor}
          </p>

          <p className="timeline-date">
            <strong>Date:</strong>{' '}
            {new Date(event.occurred_at).toLocaleString()}
          </p>
        </div>
      </article>
    ))}
  </div>
)}
      </section>
    </main>
  )
}