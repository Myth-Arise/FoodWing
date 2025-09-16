import React, { useEffect, useState } from 'react';
import './Signup.css';
import './Toast.css';

interface Donation {
  _id: string;
  title: string;
  description: string;
  food_type: string;
  veg_nonveg: string;
  quantity: number;
  quantity_unit: string;
  best_before?: string | null;
  pickup_ready_from: string;
  pickup_ready_until: string;
  location: { type: string; coordinates: [number, number] };
  address: string;
  photos: string[];
  status: string;
  created_at: string;
  updated_at: string;
}


// Toast notification component
const Toast: React.FC<{ message: string; type?: 'success' | 'error' | 'info'; onClose: () => void }> = ({ message, type = 'info', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3200);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className={`toast-notification toast-${type}`}> 
      {type === 'success' && <span style={{fontWeight:900,fontSize:'1.3em'}}>✔</span>}
      {type === 'error' && <span style={{fontWeight:900,fontSize:'1.3em'}}>✖</span>}
      {type === 'info' && <span style={{fontWeight:900,fontSize:'1.3em'}}>ℹ️</span>}
      <span>{message}</span>
    </div>
  );
};

const NGOdash: React.FC = () => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  // Toast state
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);
  // Filter/search state
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/donate')
      .then(res => res.json())
      .then(data => {
        setDonations(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setToast({ message: 'Failed to fetch donations.', type: 'error' });
      });
  }, []);

  return (
    <div
      className="ngodash-root"
      style={{
        minHeight: "100vh",
        height: "100vh",
        width: "100vw",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "#f7f8fa",
        padding: 0,
        margin: 0,
        overflow: "hidden",
      }}
    >
      {/* Toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div style={{ width: '100%', textAlign: 'center', margin: '2rem 0 1.5rem 0' }}>
        <h1 style={{ fontSize: '2.3rem', fontWeight: 800, color: '#007bff', margin: 0 }}>Donations Available</h1>
      </div>
      <div style={{ width: '100%', textAlign: 'center', marginBottom: '2rem' }}>
        <h2>NGO Dashboard</h2>
      </div>
      {/* Filter/Search Bar */}
      <div style={{
        width: '100%',
        maxWidth: 420,
        margin: '0 auto 1.2rem auto',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.7rem',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f5faff',
        borderRadius: '12px',
        boxShadow: '0 2px 8px #007bff11',
        padding: '1rem 1.2rem',
      }}>
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: 2,
            minWidth: 120,
            padding: '0.5rem 0.8rem',
            borderRadius: 8,
            border: '1px solid #b6d0ff',
            fontSize: '1rem',
            outline: 'none',
          }}
        />
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          style={{
            flex: 1,
            minWidth: 90,
            padding: '0.5rem 0.6rem',
            borderRadius: 8,
            border: '1px solid #b6d0ff',
            fontSize: '1rem',
            outline: 'none',
          }}
        >
          <option value="">All Types</option>
          <option value="prepared">Prepared</option>
          <option value="raw">Raw</option>
          <option value="cooked">Cooked</option>
          <option value="bakery">Bakery</option>
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          style={{
            flex: 1,
            minWidth: 90,
            padding: '0.5rem 0.6rem',
            borderRadius: 8,
            border: '1px solid #b6d0ff',
            fontSize: '1rem',
            outline: 'none',
          }}
        >
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="reserved">Reserved</option>
          <option value="collected">Collected</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>
      {loading ? (
        <div style={{ margin: 'auto' }}>Loading donations...</div>
      ) : donations.filter(don => {
        const matchesTitle = don.title?.toLowerCase().includes(search.toLowerCase());
        const matchesType = !filterType || don.food_type === filterType;
        const matchesStatus = !filterStatus || don.status === filterStatus;
        return matchesTitle && matchesType && matchesStatus;
      }).length === 0 ? (
        <div style={{ margin: 'auto' }}>No donations found.</div>
      ) : (
        <div className="donations-list" style={{
          width: '100%',
          maxWidth: 480,
          gap: '2rem',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          display: 'flex',
          minHeight: '40vh',
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
          paddingBottom: '2rem',
        }}>
          {donations.filter(don => {
            const matchesTitle = don.title?.toLowerCase().includes(search.toLowerCase());
            const matchesType = !filterType || don.food_type === filterType;
            const matchesStatus = !filterStatus || don.status === filterStatus;
            return matchesTitle && matchesType && matchesStatus;
          }).map(donation => (
            <div
              className="donation-card"
              key={donation._id}
              style={{
                borderRadius: '18px',
                boxShadow: '0 6px 28px #007bff22, 0 2px 8px #23272f22',
                background: 'linear-gradient(135deg, #f5faff 60%, #e3f0ff 100%)',
                color: '#23272f',
                padding: '2.2rem 2.5rem',
                margin: '0.5rem 0',
                minWidth: 280,
                maxWidth: 420,
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                transition: 'box-shadow 0.3s, transform 0.3s, background 0.3s',
                cursor: 'default',
                position: 'relative',
              }}
            >
              {/* Status Badge */}
              <span
                className="donation-status-badge"
                style={{
                  position: 'absolute',
                  top: 18,
                  right: 18,
                  padding: '0.35em 1.1em',
                  borderRadius: '1.2em',
                  fontWeight: 700,
                  fontSize: '0.98em',
                  letterSpacing: '0.5px',
                  color: '#fff',
                  background:
                    donation.status === 'open' ? 'linear-gradient(90deg, #28a745 60%, #43e97b 100%)' :
                    donation.status === 'reserved' ? 'linear-gradient(90deg, #ffc107 60%, #ffe259 100%)' :
                    donation.status === 'collected' ? 'linear-gradient(90deg, #007bff 60%, #00c6ff 100%)' :
                    donation.status === 'cancelled' ? 'linear-gradient(90deg, #dc3545 60%, #ff6a6a 100%)' :
                    donation.status === 'expired' ? 'linear-gradient(90deg, #6c757d 60%, #bdbdbd 100%)' :
                    '#007bff',
                  boxShadow: '0 2px 8px #007bff22',
                  zIndex: 2,
                }}
              >
                {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
              </span>
              <h4 style={{ color: '#007bff', fontWeight: 700, fontSize: '1.25rem', marginBottom: 6 }}>{donation.title}</h4>
              <p style={{ color: '#23272f', fontSize: '1.05rem', marginBottom: 8 }}>{donation.description}</p>
              <div style={{ marginBottom: 4 }}><b>Type:</b> {donation.food_type} | <b>{donation.veg_nonveg === 'veg' ? 'Veg' : 'Non-Veg'}</b></div>
              <div style={{ marginBottom: 4 }}><b>Quantity:</b> {donation.quantity} {donation.quantity_unit}</div>
              <div style={{ marginBottom: 4, color: '#555' }}>
                <b>Pickup:</b> {new Date(donation.pickup_ready_from).toLocaleString()} - {new Date(donation.pickup_ready_until).toLocaleString()}
              </div>
              <div style={{ marginBottom: 4 }}><b>Address:</b> {donation.address}</div>
              {donation.photos && donation.photos.length > 0 && (
                <div className="donation-photos" style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  {donation.photos.map((url, idx) => (
                    <img key={idx} src={url} alt="donation" style={{ maxWidth: '70px', maxHeight: '70px', borderRadius: '10px', boxShadow: '0 2px 8px #007bff22' }} />
                  ))}
                </div>
              )}
              <div style={{ fontSize: '0.8rem', color: '#888', marginTop: 8 }}>
                <b>Created:</b> {new Date(donation.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NGOdash;
