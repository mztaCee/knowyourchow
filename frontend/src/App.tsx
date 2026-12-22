import { useAuth } from './AuthContext'
import Login from './Login'
import PublicPassport from './PublicPassport'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { QRCodeSVG } from 'qrcode.react'
import './App.css'

type Batch = {
  id: string
  product: string
  farmerName: string
  farmLocation: string
  quantity: number
  harvestDate: string
  destination: string
}
type SupplyChainEvent = {
  id: string
  batchId: string
  actor: string
  location: string
  action: string
  timestamp: string
}

function App() {
  const { user, role, loading } = useAuth()
  const batchIdFromUrl = new URLSearchParams(window.location.search).get('batch')
 const [batches, setBatches] = useState<Batch[]>([])

 useEffect(() => {
  async function loadBatches() {
    const { data, error } = await supabase
      .from('batches')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to load batches:', error.message)
      return
    }

    const loadedBatches: Batch[] = (data ?? []).map((batch) => ({
      id: batch.id,
      product: batch.product,
      farmerName: batch.farmer_name,
      farmLocation: batch.farm_location,
      quantity: Number(batch.quantity),
      harvestDate: batch.harvest_date,
      destination: batch.destination,
    }))

    setBatches(loadedBatches)
  }

  loadBatches()
}, [])

  const [showBatchForm, setShowBatchForm] = useState(false)
 const [events, setEvents] = useState<SupplyChainEvent[]>(() => {
  const savedEvents = localStorage.getItem('knowyourchow_events')

  if (savedEvents) {
    try {
      return JSON.parse(savedEvents) as SupplyChainEvent[]
    } catch {
      return []
    }
  }

  return []
})

useEffect(() => {
  localStorage.setItem('knowyourchow_events', JSON.stringify(events))
}, [events])

  const [showTrackingForm, setShowTrackingForm] = useState(false)
  const [showVerifyForm, setShowVerifyForm] = useState(false)
  const [verifiedBatch, setVerifiedBatch] = useState<Batch | null>(null)
  const [qrBatch, setQrBatch] = useState<Batch | null>(null)
  const [verificationSearched, setVerificationSearched] = useState(false)

  useEffect(() => {
  async function testConnection() {
    const { data, error } = await supabase
      .from('batches')
      .select('id')
      .limit(1)

    if (error) {
      console.error('Supabase connection failed:', error.message)
      return
    }

    console.log('Supabase connection successful!', data)
  }

  testConnection()
}, [])

if (loading) {
  return <div>Loading KnowYourChow...</div>
}

if (batchIdFromUrl) {
  return <PublicPassport batchId={batchIdFromUrl} />
}

if (!user) {
  return <Login />
}

if (!role) {
  return (
    <div className="app-container">
      <h2>Access restricted</h2>
      <p>Your account does not have an authorised operator role.</p>
    </div>
  )
}

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🥬</span>
          <div>
            <h2>KnowYourChow</h2>
            <small>Food Traceability</small>
          </div>
        </div>

        <nav>
          <p className="nav-heading">MAIN MENU</p>
          <button
  className="nav-link"
  onClick={() => setShowBatchForm(true)}
>
  ＋ Register Batch
</button>
          
          <button
  className="nav-link"
  onClick={() => setShowTrackingForm(true)}
>
  ↗ Supply Chain
</button>
          <a className="nav-link" href="#">⌕ Verify Product</a>
          <a className="nav-link" href="#">⚑ Incident Reports</a>
        </nav>

        <div className="sidebar-footer">
          <small>KNOWYOURCHOW MVP</small>
          <p>Know what you eat. Know where it comes from.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Overview</h1>
            <p>Welcome to your food traceability dashboard.</p>
          </div>
          <div className="user-profile">
            <span>Administrator</span>
            <div className="avatar">A</div>
          </div>
        </header>


{showBatchForm && (
  <section className="panel batch-form">
    <h3>Register a New Tomato Batch</h3>
    <p>Enter product information to create a traceability record.</p>

    <form
      onSubmit={async (event) =>  {
        event.preventDefault()

        const formData = new FormData(event.currentTarget)

        const newBatch: Batch = {
          id: `KURC-${Date.now()}`,
          product: String(formData.get('product')),
          farmerName: String(formData.get('farmerName')),
          farmLocation: String(formData.get('farmLocation')),
          quantity: Number(formData.get('quantity')),
          harvestDate: String(formData.get('harvestDate')),
          destination: String(formData.get('destination')),
        }

        const { error } = await supabase.from('batches').insert({
  id: newBatch.id,
  product: newBatch.product,
  farmer_name: newBatch.farmerName,
  farm_location: newBatch.farmLocation,
  quantity: newBatch.quantity,
  harvest_date: newBatch.harvestDate,
  destination: newBatch.destination,
})

if (error) {
  console.error('Failed to save batch:', error)
  alert(`Could not save batch: ${error.message}`)
  return
}

        setBatches((currentBatches) => [...currentBatches, newBatch])
        setShowBatchForm(false)
      }}
    >
      <label>
        Product name
        <input name="product" defaultValue="Tomatoes" required />
      </label>

      <label>
        Farmer's name
        <input name="farmerName" placeholder="Enter farmer's name" required />
      </label>

      <label>
        Farm location
        <input name="farmLocation" defaultValue="Kano, Nigeria" required />
      </label>

      <label>
        Quantity (kg)
        <input name="quantity" type="number" min="1" placeholder="500" required />
      </label>

      <label>
        Harvest date
        <input name="harvestDate" type="date" required />
      </label>

      <label>
        Destination
        <input name="destination" defaultValue="Abuja, Nigeria" required />
      </label>

      <div className="form-actions">
        <button type="submit">Register Batch</button>
        <button
          type="button"
          onClick={() => setShowBatchForm(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  </section>
)}

{showTrackingForm && (
  <section className="panel batch-form">
    <h3>Record Supply Chain Activity</h3>
    <p>Record a custody or movement event for a registered batch.</p>

    <form
      onSubmit={async (event) =>  {
        event.preventDefault()

        const formData = new FormData(event.currentTarget)

        const newEvent: SupplyChainEvent = {
          id: `EVENT-${Date.now()}`,
          batchId: String(formData.get('batchId')),
          actor: String(formData.get('actor')),
          location: String(formData.get('location')),
          action: String(formData.get('action')),
          timestamp: new Date().toISOString(),
        }

        const { error } = await supabase.from('supply_chain_events').insert({
  id: newEvent.id,
  batch_id: newEvent.batchId,
  actor: newEvent.actor,
  location: newEvent.location,
  action: newEvent.action,
  occurred_at: newEvent.timestamp,
})

if (error) {
  console.error('Failed to save supply-chain event:', error)
  alert(`Could not save event: ${error.message}`)
  return
}

        setEvents((currentEvents) => [...currentEvents, newEvent])
        setShowTrackingForm(false)
      }}
    >
      <label>
        Select batch
        <select name="batchId" required>
          {batches.map((batch) => (
            <option key={batch.id} value={batch.id}>
              {batch.id} - {batch.product}
            </option>
          ))}
        </select>
      </label>

      <label>
        Person or organisation responsible
        <input name="actor" placeholder="Enter transporter or retailer" required />
      </label>

      <label>
        Current location
        <input name="location" placeholder="Enter location" required />
      </label>

      <label>
        Supply chain action
        <select name="action" required>
          <option value="">Select an action</option>
          <option value="Collected from farm">Collected from farm</option>
          <option value="In transit">In transit</option>
          <option value="Received at destination">Received at destination</option>
        </select>
      </label>

      <div className="form-actions">
        <button type="submit">Save Tracking Event</button>
        <button
          type="button"
          onClick={() => setShowTrackingForm(false)}
        >
          Cancel
        </button>
      </div>
    </form>
  </section>
)}

{showVerifyForm && (
  <section className="panel batch-form">
    <h3>Verify a Food Product</h3>
    <p>Enter the batch ID to view its traceability information.</p>

    <form
      onSubmit={(event) => {
        event.preventDefault()

        const formData = new FormData(event.currentTarget)
        const batchId = String(formData.get('batchId')).trim()

        const foundBatch = batches.find(
          (batch) => batch.id === batchId
        )

        setVerifiedBatch(foundBatch ?? null)
        setVerificationSearched(true)
      }}
    >
      <label>
        Enter batch ID
        <input
          name="batchId"
          placeholder="Example: KURC-179..."
          required
        />
      </label>

      <div className="form-actions">
        <button type="submit">Verify Product</button>

        <button
          type="button"
          onClick={() => {
            setShowVerifyForm(false)
            setVerifiedBatch(null)
            setVerificationSearched(false)
          }}
        >
          Close
        </button>
      </div>
    </form>

    {verificationSearched && (
      verifiedBatch ? (
        <div className="verification-result">
          <h3>Product Record Found</h3>
          <p><strong>Batch ID:</strong> {verifiedBatch.id}</p>
          <p><strong>Product:</strong> {verifiedBatch.product}</p>
          <p><strong>Farmer:</strong> {verifiedBatch.farmerName}</p>
          <p><strong>Origin:</strong> {verifiedBatch.farmLocation}</p>
          <p><strong>Quantity:</strong> {verifiedBatch.quantity} kg</p>
          <p><strong>Harvest date:</strong> {verifiedBatch.harvestDate}</p>
          <p><strong>Destination:</strong> {verifiedBatch.destination}</p>

<h4>Supply Chain Journey</h4>

{events.filter((item) => item.batchId === verifiedBatch.id).length === 0 ? (
  <p>No supply-chain history available for this batch.</p>
) : (
  <div className="table-container">
    <table>
      <thead>
        <tr>
          <th>Action</th>
          <th>Responsible Person</th>
          <th>Location</th>
          <th>Date & Time</th>
        </tr>
      </thead>
      <tbody>
        {events
          .filter((item) => item.batchId === verifiedBatch.id)
          .map((item) => (
            <tr key={item.id}>
              <td>{item.action}</td>
              <td>{item.actor}</td>
              <td>{item.location}</td>
              <td>{new Date(item.timestamp).toLocaleString()}</td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
)}

        </div>
      ) : (
        <p>No matching batch was found. Check the batch ID and try again.</p>
      )
    )}
  </section>
)}


        <section className="welcome-banner">
          <div>
            <p className="eyebrow">FOOD TRACEABILITY PLATFORM</p>
            <h2>Know where your food comes from.</h2>
            <p>Track products, monitor shipments and verify food history.</p>
          </div>
          <span className="banner-icon">🌱</span>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Batches</span>
            <h2>{batches.length}</h2>
            <small>Registered products</small>
          </div>

          <div className="stat-card">
            <span>Active Shipments</span>
            <h2>0</h2>
            <small>Currently in transit</small>
          </div>

          <div className="stat-card">
            <span>Verified Products</span>
            <h2>0</h2>
            <small>Traceable product records</small>
          </div>

          <div className="stat-card">
            <span>Incident Reports</span>
            <h2>0</h2>
            <small>Reported safety concerns</small>
          </div>
        </section>

        <section className="content-grid">
          
<div className="panel">
  <div className="panel-heading">
    <h3>Recent Supply Chain Activity</h3>
    <span>Live updates</span>
  </div>

  {events.length === 0 ? (
    <p>No supply-chain activity recorded yet.</p>
  ) : (
    events
      .slice()
      .reverse()
      .slice(0, 3)
      .map((item) => (
        <div className="activity-item" key={item.id}>
          <div className="activity-icon">📦</div>

          <div>
            <strong>{item.action}</strong>
            <p>{item.actor} · {item.location}</p>
          </div>

          <small>
            {new Date(item.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </small>
        </div>
      ))
  )}
</div>


          <div className="panel quick-actions">
            <h3>Quick Actions</h3>
            <button type="button">＋ Register a new batch</button>
            <button
  type="button"
  onClick={() => setShowVerifyForm(true)}
>
  ⌕ Verify a product
</button>
            <button type="button">⚑ Report a food safety issue</button>
          </div>
        </section>


<section className="panel batches-panel">
  <h3>Registered Food Batches</h3>

  {batches.length === 0 ? (
    <p>No batches registered yet.</p>
  ) : (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Batch ID</th>
            <th>Product</th>
            <th>Farmer</th>
            <th>Origin</th>
            <th>Quantity</th>
            <th>Destination</th>
            <th>QR Code</th>
          </tr>
        </thead>

        <tbody>
         
{batches.map((batch) => (
  <tr key={batch.id}>
    <td>{batch.id}</td>
    <td>{batch.product}</td>
    <td>{batch.farmerName}</td>
    <td>{batch.farmLocation}</td>
    <td>{batch.quantity} kg</td>
    <td>{batch.destination}</td>
    <td>
      <button
        type="button"
        onClick={() => setQrBatch(batch)}
      >
        Generate QR
      </button>
    </td>
  </tr>
))}

        </tbody>
      </table>
    </div>
  )}
</section>

{qrBatch && (
  <section className="panel batches-panel">
    <h3>Product QR Code</h3>

    <p>Batch ID: {qrBatch.id}</p>

    <div className="qr-display">
      <QRCodeSVG
        value={`${window.location.origin}/?batch=${encodeURIComponent(qrBatch.id)}`}
        size={220}
        level="H"
      />
    </div>

    <p>Scan this code to identify the food batch.</p>

    <button
      type="button"
      onClick={() => setQrBatch(null)}
    >
      Close QR Code
    </button>
  </section>
)}


<section className="panel batches-panel">
  <h3>Supply Chain History</h3>

  {events.length === 0 ? (
    <p>No supply-chain events recorded yet.</p>
  ) : (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Batch ID</th>
            <th>Action</th>
            <th>Responsible Person</th>
            <th>Location</th>
            <th>Date & Time</th>
          </tr>
        </thead>

        <tbody>
          {events.map((item) => (
            <tr key={item.id}>
              <td>{item.batchId}</td>
              <td>{item.action}</td>
              <td>{item.actor}</td>
              <td>{item.location}</td>
              <td>{new Date(item.timestamp).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</section>

        <footer className="page-footer">
          KnowYourChow (KURC) · Hackathon MVP · Stellar Network integration pending
        </footer>
      </main>
    </div>
  )
}

export default App
