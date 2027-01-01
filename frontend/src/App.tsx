import { useAuth } from './AuthContext'
import WalletConnect from './WalletConnect'
import Login from './Login'
import LandingPage from './LandingPage'
import PublicPassport from './PublicPassport'
import ThemeToggle from './ThemeToggle'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { registerBatchOnChain } from './stellar'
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
type IncidentReport = {
  id: string
  batchId: string
  incidentType: string
  description: string
  location: string
  status: string
  createdAt: string
  isPublic: boolean
  approvedAt: string | null
  approvedBy: string | null
}

function formatActivityTimestamp(timestamp: string | null | undefined) {
  if (typeof timestamp !== 'string' || timestamp.trim() === '') {
    return 'Date unavailable'
  }

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function App() {
 const { user, role, loading, signOut } = useAuth()
  const [showLogin, setShowLogin] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
  const savedTheme = localStorage.getItem('kurch-theme')
  return savedTheme === 'dark' ? 'dark' : 'light'
})

useEffect(() => {
  document.documentElement.dataset.theme = theme
  localStorage.setItem('kurch-theme', theme)
}, [theme])

const toggleTheme = () => {
  setTheme((currentTheme) =>
    currentTheme === 'light' ? 'dark' : 'light'
  )
}
  const batchIdFromUrl = new URLSearchParams(window.location.search).get('batch')
 const [batches, setBatches] = useState<Batch[]>([])
 const [walletAddress, setWalletAddress] = useState<string | null>(null)
 console.log('Connected wallet:', walletAddress)
 const [incidents, setIncidents] = useState<IncidentReport[]>([])
 const [incidentFetchState, setIncidentFetchState] = useState<
   'loading' | 'success' | 'error'
 >('loading')
 const [showProfileMenu, setShowProfileMenu] = useState(false)
 const [copiedId, setCopiedId] = useState<string | null>(null)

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

useEffect(() => {
  async function loadIncidents() {
    try {
      const { data, error } = await supabase
        .from('incident_reports')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Failed to load incidents:', error.message)
        setIncidentFetchState('error')
        return
      }

      const loadedIncidents: IncidentReport[] = (data ?? []).map((incident) => ({
  id: incident.id,
  batchId: incident.batch_id,
  incidentType: incident.incident_type,
  description: incident.description,
  location: incident.location,
  status: incident.status,
  createdAt: incident.created_at,
  isPublic: incident.is_public,
  approvedAt: incident.approved_at,
  approvedBy: incident.approved_by,
}))

      setIncidents(loadedIncidents)
      setIncidentFetchState('success')
    } catch (error) {
      console.error('Failed to load incidents:', error)
      setIncidentFetchState('error')
    }
  }

  loadIncidents()
}, [])


  const [showBatchForm, setShowBatchForm] = useState(false)
 const [events, setEvents] = useState<SupplyChainEvent[]>([])
 useEffect(() => {
  async function loadEvents() {
    const { data, error } = await supabase
      .from('supply_chain_events')
      .select('*')
      .order('occurred_at', { ascending: false })

    if (error) {
      console.error('Failed to load supply-chain events:', error.message)
      return
    }

    const loadedEvents: SupplyChainEvent[] = (data ?? []).map((event) => ({
      id: event.id,
      batchId: event.batch_id,
      actor: event.actor,
      location: event.location,
      action: event.action,
      timestamp: event.occurred_at,
    }))

    setEvents(loadedEvents)
  }

  loadEvents()
}, [])
const activeShipments = batches.filter((batch) => {
  const batchEvents = events
    .filter((event) => event.batchId === batch.id)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
    )

  return batchEvents[0]?.action === 'In transit'
}).length
const trackedBatches = batches.filter((batch) =>
  events.some((event) => event.batchId === batch.id)
).length
const recallIncidents = incidents.filter(
  (incident) => incident.status === 'Recall Issued'
)
const recallBatchIds = [
  ...new Set(
    recallIncidents
      .map((incident) => incident.batchId)
      .filter((batchId) => batchId.trim() !== '')
  ),
]
  const [showTrackingForm, setShowTrackingForm] = useState(false)
  const [showIncidentForm, setShowIncidentForm] = useState(false)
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
  return (
    <PublicPassport
      batchId={batchIdFromUrl}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  )
}

if (!user) {
  if (showLogin) {
    return <Login theme={theme} onToggleTheme={toggleTheme} />
  }

  return (
    <LandingPage
      onOperatorLogin={() => setShowLogin(true)}
      theme={theme}
      onToggleTheme={toggleTheme}
    />
  )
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
        <img
          src="/assets/kurch-logo.png"
          alt="KURCH"
          className="sidebar-logo"
        />
      </div>

      <nav>
          <p className="nav-heading">MAIN MENU</p>
          <button
  className={`nav-link ${showBatchForm ? 'active' : ''}`}
  onClick={() => setShowBatchForm(true)}
>
  ＋ Register Batch
</button>
          
          <button
 className={`nav-link ${showTrackingForm ? 'active' : ''}`}
  onClick={() => setShowTrackingForm(true)}
>
  ↗ Supply Chain
</button>
          <button
  type="button"
 className={`nav-link ${showVerifyForm ? 'active' : ''}`}
  onClick={() => setShowVerifyForm(true)}
>
  ⌕ Verify Product
</button>
          <button
  className={`nav-link ${showIncidentForm ? 'active' : ''}`}
  type="button"
  onClick={() => setShowIncidentForm(true)}
>
  🚩 Incident Reports
</button>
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
          <ThemeToggle theme={theme} onToggleTheme={toggleTheme} />
         <div className="user-profile">
  <button
    type="button"
    className="profile-trigger"
    onClick={() => setShowProfileMenu((current) => !current)}
    aria-expanded={showProfileMenu}
  >
    <span>Administrator</span>
    <div className="avatar">A</div>
  </button>

  {showProfileMenu && (
    <div className="profile-dropdown">
      <div className="profile-dropdown-header">
        <strong>Administrator</strong>
        <span>{user?.email || 'Email unavailable'}</span>
      </div>

      <div className="profile-detail">
        <span>Role</span>
        <strong>{role || 'Administrator'}</strong>
      </div>

      <div className="profile-detail">
        <span>Account status</span>
        <strong className="account-active">Active</strong>
      </div>

      <button
        type="button"
        className="logout-button"
        onClick={async () => {
          try {
            await signOut()
            setShowLogin(false)
            setShowProfileMenu(false)
          } catch (error) {
            console.error('Logout failed:', error)
            alert('Unable to log out. Please try again.')
          }
        }}
      >
        Log out
      </button>
    </div>
  )}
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

if (walletAddress) {
  try {
    const blockchainResult = await registerBatchOnChain(
      {
        id: newBatch.id,
        product: newBatch.product,
        farmer_name: newBatch.farmerName,
        farm_location: newBatch.farmLocation,
        quantity: newBatch.quantity,
        harvest_date: newBatch.harvestDate,
        destination: newBatch.destination,
      },
      walletAddress
    )

    console.log('Blockchain registration:', blockchainResult)
    console.log(
  'Stellar transaction hash:',
  blockchainResult.result.sendTransactionResponse?.hash
)

console.log(
  'Stellar final status:',
  blockchainResult.result.getTransactionResponse?.status
)

    alert('Batch saved to Supabase and registered on Stellar Testnet!')
  } catch (blockchainError) {
    console.error('Stellar registration failed:', blockchainError)

    alert(
      `Batch saved to Supabase, but Stellar registration failed: ${
        blockchainError instanceof Error
          ? blockchainError.message
          : 'Unknown error'
      }`
    )
  }
} else {
  alert('Batch saved to Supabase. Connect your Varial wallet to register it on Stellar.')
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


{showIncidentForm && (
  <section className="panel">
    <h2>Report Food Safety Incident</h2>
    <p>Report a suspected food-safety issue linked to a registered batch.</p>

    <form
      onSubmit={async (event) => {
        event.preventDefault()

        const form = event.currentTarget
        const formData = new FormData(form)

        const newIncident: IncidentReport = {
          id: `INC-${Date.now()}`,
          batchId: String(formData.get('batchId')),
          incidentType: String(formData.get('incidentType')),
          description: String(formData.get('description')),
          location: String(formData.get('location')),
          status: 'Under Investigation',
          createdAt: new Date().toISOString(), isPublic: false,
approvedAt: null,
approvedBy: null,
        }
        console.log('Shipment calculation debug:', {
  batches: batches.map((batch) => batch.id),
  events: events.map((event) => ({
    batchId: event.batchId,
    action: event.action,
    timestamp: event.timestamp,
  })),
  activeShipments,
})

        const { error } = await supabase
          .from('incident_reports')
          .insert({
            id: newIncident.id,
            batch_id: newIncident.batchId,
            incident_type: newIncident.incidentType,
            description: newIncident.description,
            location: newIncident.location,
            status: newIncident.status,
          })

        if (error) {
          alert(`Could not submit incident: ${error.message}`)
          return
        }

        setIncidents((current) => [newIncident, ...current])
        form.reset()
        setShowIncidentForm(false)
        alert('Incident report submitted successfully.')
      }}
    >
      <label>
        Affected batch
        <select name="batchId" required defaultValue="">
          <option value="" disabled>Select a batch</option>
          {batches.map((batch) => (
            <option key={batch.id} value={batch.id}>
              {batch.product} — {batch.id}
            </option>
          ))}
        </select>
      </label>

      <label>
        Incident type
        <select name="incidentType" required defaultValue="">
          <option value="" disabled>Select incident type</option>
          <option value="Suspected contamination">Suspected contamination</option>
          <option value="Spoilage">Spoilage</option>
          <option value="Damaged packaging">Damaged packaging</option>
          <option value="Other food safety concern">Other food safety concern</option>
        </select>
      </label>

      <label>
        Incident location
        <input
          name="location"
          type="text"
          placeholder="e.g. Abuja, Nigeria"
          required
        />
      </label>

      <label>
        Description
        <textarea
          name="description"
          placeholder="Describe the suspected food safety issue..."
          required
          rows={4}
        />
      </label>

      <button type="submit">Submit Incident Report</button>
      <button
        type="button"
        onClick={() => setShowIncidentForm(false)}
      >
        Cancel
      </button>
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
  <>
    <p className="table-scroll-hint" id="journey-table-scroll-hint">
      Scroll horizontally to view all columns.
    </p>
    <div
      className="table-container"
      role="region"
      aria-label={`Supply-chain journey for batch ${verifiedBatch.id}`}
      aria-describedby="journey-table-scroll-hint"
      tabIndex={0}
    >
    <table>
      <caption className="dashboard-visually-hidden">
        Supply-chain journey for batch {verifiedBatch.id}
      </caption>
      <thead>
        <tr>
          <th scope="col">Action</th>
          <th scope="col">Responsible Person</th>
          <th scope="col">Location</th>
          <th scope="col">Date & Time</th>
        </tr>
      </thead>
      <tbody>
        {events
  .filter((item) => item.batchId === verifiedBatch.id)
  .sort(
    (a, b) =>
      new Date(a.timestamp).getTime() -
      new Date(b.timestamp).getTime()
  )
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
  </>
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
  <h2>{activeShipments}</h2>
  <small>Currently in transit</small>
</div>

          <div className="stat-card">
  <span>Tracked Batches</span>
  <h2>{trackedBatches}</h2>
  <small>Products with supply-chain activity</small>
</div>

          <div className="stat-card">
  <span>Incident Reports</span>
  <h2>
    {incidentFetchState === 'loading'
      ? '...'
      : incidentFetchState === 'error'
        ? 'N/A'
        : incidents.length}
  </h2>
  <small>
    {incidentFetchState === 'loading'
      ? 'Loading reports'
      : incidentFetchState === 'error'
        ? 'Report data unavailable'
        : 'Reported safety concerns'}
  </small>
</div>
        </section>

        <section className="content-grid">
          
<>
  {/* RECENT SUPPLY CHAIN ACTIVITY */}
  <div className="panel">
    <div className="panel-heading">
      <h3>Recent Supply Chain Activity</h3>
      <span>Latest records</span>
    </div>

    {events.length === 0 ? (
      <p>No supply-chain activity recorded yet.</p>
    ) : (
     events
  .slice()
  .sort(
    (a, b) =>
      new Date(b.timestamp).getTime() -
      new Date(a.timestamp).getTime()
  )
  .slice(0, 3)
        .map((item) => (
          <div className="activity-item" key={item.id}>
            <div className="activity-icon">📦</div>

            <div>
              <strong>{item.action}</strong>
              <p>{item.actor} · {item.location}</p>
            </div>

            <small>{formatActivityTimestamp(item.timestamp)}</small>
          </div>
        ))
    )}
  </div>

  {/* FOOD SAFETY OVERVIEW */}
  <div className="panel food-safety-overview">
    <div className="panel-heading">
      <h3>Food Safety Overview</h3>
      <span>Incident monitoring</span>
    </div>

    {incidentFetchState === 'loading' ? (
      <p role="status">Loading food-safety data...</p>
    ) : incidentFetchState === 'error' ? (
      <p role="alert">
        Food-safety data is unavailable because incident reports could not be
        loaded.
      </p>
    ) : (
      <>
        {recallIncidents.length > 0 && (
          <div className="recall-alert" role="status" aria-live="polite">
            <strong>Recall status recorded</strong>
            <span>
              {recallIncidents.length} incident report
              {recallIncidents.length === 1 ? ' is' : 's are'} marked Recall
              Issued.
            </span>
            {recallBatchIds.length > 0 && (
              <span>Batch ID(s): {recallBatchIds.join(', ')}</span>
            )}
          </div>
        )}

        <div className="safety-stat">
          <div className="safety-stat-icon investigation-icon">!</div>
          <div>
            <strong>
              {incidents.filter(
                (item) => item.status === 'Under Investigation'
              ).length}
            </strong>
            <span>Under Investigation</span>
          </div>
        </div>

        <div className="safety-stat">
          <div className="safety-stat-icon recall-icon">!</div>
          <div>
            <strong>{recallIncidents.length}</strong>
            <span>Recalls Issued</span>
          </div>
        </div>

        <div className="safety-stat">
          <div className="safety-stat-icon resolved-icon">✓</div>
          <div>
            <strong>
              {incidents.filter((item) => item.status === 'Resolved').length}
            </strong>
            <span>Resolved</span>
          </div>
        </div>

        <div className="safety-total">
          Total reported incidents: <strong>{incidents.length}</strong>
        </div>
      </>
    )}
  </div>
</>

        </section>

<WalletConnect onAddressChange={setWalletAddress} />

<section className="panel batches-panel">
  <h3>Registered Food Batches</h3>

  {batches.length === 0 ? (
    <p>No batches registered yet.</p>
  ) : (
    <>
      <p className="table-scroll-hint" id="batch-table-scroll-hint">
        Scroll horizontally to view all columns.
      </p>
      <div
        className="table-container"
        role="region"
        aria-label="Registered food batches"
        aria-describedby="batch-table-scroll-hint"
        tabIndex={0}
      >
      <table>
        <caption className="dashboard-visually-hidden">
          Registered food batches
        </caption>
        <thead>
          <tr>
            <th scope="col">Batch ID</th>
            <th scope="col">Product</th>
            <th scope="col">Farmer</th>
            <th scope="col">Origin</th>
            <th scope="col">Quantity</th>
            <th scope="col">Destination</th>
            <th scope="col">Tracking Status</th>
            <th scope="col">QR Code</th>
          </tr>
        </thead>

        <tbody>
         
{batches.map((batch) => (
  <tr key={batch.id}>
    
    <td>
      <div className="copy-id-cell">
        <span>{batch.id}</span>

        <button
  type="button"
  className={`copy-id-button ${copiedId === batch.id ? 'copied' : ''}`}
  title={copiedId === batch.id ? 'Copied!' : 'Copy batch ID'}
  aria-label={`Copy batch ID ${batch.id}`}
  onClick={async () => {
    try {
     await navigator.clipboard.writeText(batch.id)
setCopiedId(batch.id)

window.setTimeout(() => {
  setCopiedId((current) =>
    current === batch.id ? null : current
  )
}, 1500)
    } catch {
      alert('Could not copy batch ID. Please copy it manually.')
    }
  }}
>
  {copiedId === batch.id ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  )}
</button>
      </div>
    </td>

    <td>{batch.product}</td>
    <td>{batch.farmerName}</td>
    <td>{batch.farmLocation}</td>
    <td>{batch.quantity} kg</td>
    <td>{batch.destination}</td>
    {(() => {
  const batchEvents = events
    .filter((event) => event.batchId === batch.id)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
    )

  const latestAction = batchEvents[0]?.action

  const trackingStatus =
    latestAction === 'In transit'
      ? 'In Transit'
      : latestAction === 'Received at destination'
        ? 'Delivered'
        : latestAction
          ? 'Tracking Started'
          : 'Not Tracked'

  return (
    <td>
      <span className={`tracking-status ${trackingStatus.toLowerCase().replaceAll(' ', '-')}`}>
        {trackingStatus}
      </span>
    </td>
  )
})()}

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
    </>
  )}
</section>

{qrBatch && (
  <section className="panel batches-panel qr-panel">
    <div className="qr-header">
      <h2>Product Passport QR Code</h2>
      <p>
        Scan to discover this product's origin, supply-chain
        journey and blockchain verification status.
      </p>
    </div>

    <div className="qr-display">
      <QRCodeSVG
        value={`${window.location.origin}/?batch=${encodeURIComponent(qrBatch.id)}`}
        size={220}
        level="H"
        includeMargin={true}
      />
    </div>

    <div className="qr-batch-details">
      <p><strong>Product:</strong> {qrBatch.product}</p>
      <p><strong>Batch ID:</strong> {qrBatch.id}</p>
    </div>

    <p className="qr-instruction">
      Open your phone camera and scan this QR code to view
      the public product passport.
    </p>

    <button
      type="button"
      onClick={() => setQrBatch(null)}
    >
      Close QR Code
    </button>
  </section>
)}

<section className="panel supply-history-panel">
  <h3>Supply Chain History</h3>

  {events.length === 0 ? (
    <p>No supply-chain events recorded yet.</p>
  ) : (
    <>
      <p className="table-scroll-hint" id="supply-history-table-scroll-hint">
        Scroll horizontally to view all columns.
      </p>
      <div
        className="table-container"
        role="region"
        aria-label="Supply chain history"
        aria-describedby="supply-history-table-scroll-hint"
        tabIndex={0}
      >
      <table>
        <caption className="dashboard-visually-hidden">
          Supply chain history
        </caption>
        <thead>
          <tr>
            <th scope="col">Batch ID</th>
            <th scope="col">Action</th>
            <th scope="col">Responsible Person</th>
            <th scope="col">Location</th>
            <th scope="col">Date & Time</th>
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
    </>
  )}
</section>

<section className="panel incident-reports-panel">
  <h3>Food Safety Incident Reports</h3>

  {incidentFetchState === 'loading' ? (
    <p role="status">Loading incident reports...</p>
  ) : incidentFetchState === 'error' ? (
    <p role="alert">
      Incident reports could not be loaded. Refresh the page to try again.
    </p>
  ) : incidents.length === 0 ? (
    <p>No incident reports recorded yet.</p>
  ) : (
    <>
      <p className="table-scroll-hint" id="incident-table-scroll-hint">
        Scroll horizontally to view all columns.
      </p>
      <div
        className="table-container"
        role="region"
        aria-label="Food safety incident reports"
        aria-describedby="incident-table-scroll-hint"
        tabIndex={0}
      >
      <table>
        <caption className="dashboard-visually-hidden">
          Food safety incident reports
        </caption>
        <thead>
          <tr>
            <th scope="col">Incident ID</th>
            <th scope="col">Batch ID</th>
            <th scope="col">Incident Type</th>
            <th scope="col">Location</th>
            <th scope="col">Description</th>
            <th scope="col">Status</th>
            <th scope="col">Public Approval</th>
            <th scope="col">Date Reported</th>
          </tr>
        </thead>

        <tbody>
          {incidents.map((incident) => (
            <tr key={incident.id}>
              <td>{incident.id}</td>
              <td>{incident.batchId}</td>
              <td>{incident.incidentType}</td>
              <td>{incident.location}</td>
              <td>{incident.description}</td>
              <td>
  <select
  className={`incident-status-select ${incident.status.toLowerCase().replaceAll(' ', '-')}`}
  aria-label={`Status for incident ${incident.id}`}
  value={incident.status}
    onChange={async (event) => {
      const newStatus = event.target.value

      const { error } = await supabase
        .from('incident_reports')
        .update({ status: newStatus })
        .eq('id', incident.id)

      if (error) {
        alert(`Could not update status: ${error.message}`)
        return
      }

      setIncidents((current) =>
        current.map((item) =>
          item.id === incident.id
            ? { ...item, status: newStatus }
            : item
        )
      )
    }}
  >
    <option value="Under Investigation">Under Investigation</option>
    <option value="Recall Issued">Recall Issued</option>
    <option value="Resolved">Resolved</option>
  </select>
</td>
<td>
  <div className="approval-actions">
    {incident.isPublic ? (
      <>
        <span className="approval-approved">Approved</span>

        <button
          type="button"
          onClick={async () => {
            const { error } = await supabase
              .from('incident_reports')
              .update({
                is_public: false,
                approved_at: null,
                approved_by: null,
              })
              .eq('id', incident.id)

            if (error) {
              alert(`Could not revoke approval: ${error.message}`)
              return
            }

            setIncidents((current) =>
              current.map((item) =>
                item.id === incident.id
                  ? {
                      ...item,
                      isPublic: false,
                      approvedAt: null,
                      approvedBy: null,
                    }
                  : item
              )
            )
          }}
        >
          Revoke
        </button>
      </>
    ) : (
      <>
        <span className="approval-pending">Pending Approval</span>

        <button
          type="button"
          onClick={async () => {
            const { data: userData, error: userError } =
              await supabase.auth.getUser()

            if (userError || !userData.user) {
              alert('Could not identify the authenticated administrator.')
              return
            }

            const { error } = await supabase
              .from('incident_reports')
              .update({
                is_public: true,
                approved_at: new Date().toISOString(),
                approved_by: userData.user.id,
              })
              .eq('id', incident.id)

            if (error) {
              alert(`Could not approve incident: ${error.message}`)
              return
            }

            setIncidents((current) =>
              current.map((item) =>
                item.id === incident.id
                  ? {
                      ...item,
                      isPublic: true,
                      approvedAt: new Date().toISOString(),
                      approvedBy: userData.user.id,
                    }
                  : item
              )
            )
          }}
        >
          Approve for Public
        </button>
      </>
    )}
  </div>
</td>
              <td>
                {new Date(incident.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  )}
</section>

        <footer className="page-footer">
  KnowYourChow (KURC) · Hackathon MVP · Powered by Stellar Testnet
</footer>
      </main>
    </div>
  )
}

export default App
