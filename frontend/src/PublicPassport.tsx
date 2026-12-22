
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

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
}: {
  batchId: string
}) {
  const [batch, setBatch] = useState<Batch | null>(null)
  const [events, setEvents] = useState<SupplyChainEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

      setLoading(false)
    }

    loadPassport()
  }, [batchId])

  if (loading) {
    return <main className="app-container">Loading product passport...</main>
  }

  if (error || !batch) {
    return (
      <main className="app-container">
        <h1>KnowYourChow</h1>
        <h2>Product not found</h2>
        <p>{error || 'This product batch could not be found.'}</p>
      </main>
    )
  }

  return (
    <main className="app-container">
      <section className="panel batches-panel">
        <h1>KnowYourChow</h1>
        <p>Public Food Product Passport</p>

        <h2>{batch.product}</h2>

        <p><strong>Batch ID:</strong> {batch.id}</p>
        <p><strong>Farmer:</strong> {batch.farmer_name}</p>
        <p><strong>Farm location:</strong> {batch.farm_location}</p>
        <p><strong>Quantity:</strong> {batch.quantity} kg</p>
        <p><strong>Harvest date:</strong> {batch.harvest_date}</p>
        <p><strong>Destination:</strong> {batch.destination}</p>

        <h2>Supply-chain journey</h2>

        {events.length === 0 ? (
          <p>No supply-chain events recorded yet.</p>
        ) : (
          events.map((event) => (
            <article key={event.id}>
              <h3>{event.action}</h3>
              <p><strong>Actor:</strong> {event.actor}</p>
              <p><strong>Location:</strong> {event.location}</p>
              <p>
                <strong>Date:</strong>{' '}
                {new Date(event.occurred_at).toLocaleString()}
              </p>
            </article>
          ))
        )}
      </section>
    </main>
  )
}
