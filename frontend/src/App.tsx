
import { useState } from 'react'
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

function App() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [showBatchForm, setShowBatchForm] = useState(false)
  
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
          <a className="nav-link" href="#">＋ Register Batch</a>
          <a className="nav-link" href="#">↗ Supply Chain</a>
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
      onSubmit={(event) => {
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
              <span>Demo data</span>
            </div>

            <div className="activity-item">
              <div className="activity-icon">🌾</div>
              <div>
                <strong>Farm origin</strong>
                <p>Tomato production · Kano</p>
              </div>
              <small>Origin</small>
            </div>

            <div className="activity-item">
              <div className="activity-icon">🚚</div>
              <div>
                <strong>Transportation</strong>
                <p>Tomato shipment · Kano to Abuja</p>
              </div>
              <small>Transit</small>
            </div>

            <div className="activity-item">
              <div className="activity-icon">🏪</div>
              <div>
                <strong>Destination</strong>
                <p>Retail market · Abuja</p>
              </div>
              <small>Pending</small>
            </div>
          </div>

          <div className="panel quick-actions">
            <h3>Quick Actions</h3>
            <button type="button">＋ Register a new batch</button>
            <button type="button">⌕ Verify a product</button>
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
