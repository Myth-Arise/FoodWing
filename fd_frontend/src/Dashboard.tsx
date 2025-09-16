import React, { useState, useEffect } from 'react';
import './Dashboard.css';

import './Modal.css';
import './Fab.css';
import './Toast.css';
// Toast notification component
const Toast: React.FC<{ message: string; type?: 'success' | 'error' | 'info'; onClose: () => void }> = ({ message, type = 'info', onClose }) => {
  React.useEffect(() => {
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


const initialForm = {
  title: '',
  description: '',
  food_type: 'prepared',
  veg_nonveg: 'veg',
  quantity: '',
  quantity_unit: '',
  best_before: '',
  pickup_ready_from: '',
  pickup_ready_until: '',
  location_lat: '',
  location_lng: '',
  address: '',
  status: 'open',
};


const Dashboard: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  // Toast state
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);
  const [selectedDonation, setSelectedDonation] = useState<any | null>(null);
  // Filter/search state
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Fetch donations on mount and after new donation
  const fetchDonations = async () => {
    try {
      const res = await fetch('http://localhost:3000/donate');
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setDonations(data);
      } else {
        setDonations([]);
        setToast({ message: 'Failed to fetch donations.', type: 'error' });
      }
    } catch {
      setDonations([]);
      setToast({ message: 'Network error while fetching donations.', type: 'error' });
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (e.target.name === 'photos' && e.target instanceof HTMLInputElement && e.target.files) {
      setPhotoFiles(Array.from(e.target.files));
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    // Prepare location
    const location = {
      type: 'Point',
      coordinates: [parseFloat(form.location_lng), parseFloat(form.location_lat)]
    };
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });
      formData.append('location', JSON.stringify(location));
      photoFiles.forEach(file => {
        formData.append('photos', file);
      });
      const response = await fetch('http://localhost:3000/donate', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Donation created successfully!');
        setForm(initialForm);
        setPhotoFiles([]);
        setShowModal(false);
        fetchDonations();
        setToast({ message: 'Donation added successfully!', type: 'success' });
      } else {
        setError(data.error || 'Donation failed');
        setToast({ message: data.error || 'Donation failed', type: 'error' });
      }
    } catch (err) {
      setError('Network error');
      setToast({ message: 'Network error', type: 'error' });
    }
  };

  return (
    <div className="dashboard-main-container">
      {/* Toast notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      {/* Greeting and instructions */}
      <div style={{ width: '100%', textAlign: 'center', margin: '2.2rem 0 1.2rem 0' }}>
        <h1 style={{ fontSize: '2.3rem', fontWeight: 800, color: '#007bff', margin: 0 }}>Welcome to Food Donation!</h1>
        <p style={{ fontSize: '1.1rem', color: '#23272f', margin: '1rem auto 0.5rem auto', maxWidth: 520 }}>
          Thank you for helping NGOs by donating surplus food. Restaurants and households can add donations below. NGOs will view and claim available food. Click <b>Donate</b> to add a new donation!
        </p>
      </div>
      {/* Success message at the top */}
      {message && (
        <div className="success-message" style={{
          background: 'linear-gradient(90deg, #d4fc79 0%, #96e6a1 100%)',
          color: '#1a3c1a',
          borderRadius: '12px',
          padding: '1rem 2rem',
          margin: '1.5rem auto 1rem auto',
          fontWeight: 600,
          fontSize: '1.1rem',
          maxWidth: 420,
          boxShadow: '0 2px 12px #b6d0ff44',
          letterSpacing: '0.5px',
          textAlign: 'center',
          zIndex: 20
        }}>{message}</div>
      )}
      <h2 style={{
        textAlign: 'center',
        margin: '0 auto 1.5rem auto',
        fontWeight: 800,
        fontSize: '2.2rem',
        letterSpacing: '1px',
        color: '#007bff',
        maxWidth: 420
      }}>Dashboard</h2>
      {/* Donations List */}
      <div className="donations-list-outer">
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
        {/* Filtered donations logic */}
        {donations.filter(don => {
          const matchesTitle = don.title?.toLowerCase().includes(search.toLowerCase());
          const matchesType = !filterType || don.food_type === filterType;
          const matchesStatus = !filterStatus || don.status === filterStatus;
          return matchesTitle && matchesType && matchesStatus;
        }).length === 0 ? (
          <>
            <div className="no-donations">There are no donations made.!!</div>
            <p style={{ color: '#23272f', fontWeight: 500, marginTop: '1.2rem', fontSize: '1.1rem' }}>Welcome to the dashboard!</p>
          </>
        ) : (
          <>
            <div className="donations-list">
              {donations.filter(don => {
                const matchesTitle = don.title?.toLowerCase().includes(search.toLowerCase());
                const matchesType = !filterType || don.food_type === filterType;
                const matchesStatus = !filterStatus || don.status === filterStatus;
                return matchesTitle && matchesType && matchesStatus;
              }).map((don, idx) => (
                <div
                  className="donation-card"
                  key={don._id || idx}
                  style={{
                    borderRadius: '18px',
                    boxShadow: '0 6px 28px #007bff22, 0 2px 8px #23272f22',
                    background: 'linear-gradient(135deg, #f5faff 60%, #e3f0ff 100%)',
                    color: '#23272f',
                    padding: '2.2rem 2.5rem',
                    margin: '0.5rem 0',
                    minWidth: 340,
                    maxWidth: 420,
                    width: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    transition: 'box-shadow 0.3s, transform 0.3s, background 0.3s',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  onClick={() => setSelectedDonation(don)}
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
                        don.status === 'open' ? 'linear-gradient(90deg, #28a745 60%, #43e97b 100%)' :
                        don.status === 'reserved' ? 'linear-gradient(90deg, #ffc107 60%, #ffe259 100%)' :
                        don.status === 'collected' ? 'linear-gradient(90deg, #007bff 60%, #00c6ff 100%)' :
                        don.status === 'cancelled' ? 'linear-gradient(90deg, #dc3545 60%, #ff6a6a 100%)' :
                        don.status === 'expired' ? 'linear-gradient(90deg, #6c757d 60%, #bdbdbd 100%)' :
                        '#007bff',
                      boxShadow: '0 2px 8px #007bff22',
                      zIndex: 2,
                    }}
                  >
                    {don.status.charAt(0).toUpperCase() + don.status.slice(1)}
                  </span>
                  <h4 style={{ color: '#007bff', fontWeight: 700, fontSize: '1.25rem', marginBottom: 6 }}>{don.title}</h4>
                  <p style={{ color: '#23272f', fontSize: '1.05rem', marginBottom: 8 }}>{don.description}</p>
                  <div style={{ marginBottom: 4 }}><b>Type:</b> {don.food_type} | <b>{don.veg_nonveg === 'veg' ? 'Veg' : 'Non-Veg'}</b></div>
                  <div style={{ marginBottom: 4 }}><b>Quantity:</b> {don.quantity} {don.quantity_unit}</div>
                  <div style={{ marginBottom: 4 }}><b>Address:</b> {don.address}</div>
                  {don.photos && don.photos.length > 0 && (
                    <div className="donation-photos" style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                      {don.photos.map((url: string, i: number) => (
                        <img src={url} alt="donation" key={i} style={{ maxWidth: '70px', maxHeight: '70px', marginRight: 0, borderRadius: '10px', boxShadow: '0 2px 8px #007bff22' }} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {/* Donation Card Popup Modal */}
            {selectedDonation && (
              <div className="modal-bg" style={{ zIndex: 2000 }}>
                <div
                  className="modal-card"
                  style={{
                    width: '90vw',
                    maxWidth: 600,
                    minHeight: 400,
                    maxHeight: '90vh',
                    padding: '2.5rem 2.5rem 2rem 2.5rem',
                    borderRadius: 24,
                    boxShadow: '0 12px 48px #007bff44, 0 2px 8px #23272f22',
                    position: 'relative',
                    overflowY: 'auto',
                    background: 'linear-gradient(135deg, #f5faff 60%, #e3f0ff 100%)',
                    color: '#23272f',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    margin: 'auto',
                  }}
                >
                  {/* Close button */}
                  <button
                    onClick={() => setSelectedDonation(null)}
                    style={{
                      position: 'absolute',
                      top: 18,
                      right: 18,
                      background: 'transparent',
                      border: 'none',
                      fontSize: 28,
                      color: '#007bff',
                      cursor: 'pointer',
                      zIndex: 10,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                    aria-label="Close"
                  >
                    &times;
                  </button>
                  <h2 style={{ color: '#007bff', fontWeight: 800, fontSize: '2rem', marginBottom: 12 }}>{selectedDonation.title}</h2>
                  <p style={{ color: '#23272f', fontSize: '1.15rem', marginBottom: 12 }}>{selectedDonation.description}</p>
                  <div style={{ marginBottom: 8 }}><b>Type:</b> {selectedDonation.food_type} | <b>{selectedDonation.veg_nonveg === 'veg' ? 'Veg' : 'Non-Veg'}</b></div>
                  <div style={{ marginBottom: 8 }}><b>Quantity:</b> {selectedDonation.quantity} {selectedDonation.quantity_unit}</div>
                  <div style={{ marginBottom: 8 }}><b>Status:</b> {selectedDonation.status}</div>
                  <div style={{ marginBottom: 8 }}><b>Address:</b> {selectedDonation.address}</div>
                  {selectedDonation.best_before && (
                    <div style={{ marginBottom: 8 }}><b>Best Before:</b> {selectedDonation.best_before}</div>
                  )}
                  {selectedDonation.pickup_ready_from && (
                    <div style={{ marginBottom: 8 }}><b>Pickup Ready From:</b> {selectedDonation.pickup_ready_from}</div>
                  )}
                  {selectedDonation.pickup_ready_until && (
                    <div style={{ marginBottom: 8 }}><b>Pickup Ready Until:</b> {selectedDonation.pickup_ready_until}</div>
                  )}
                  {selectedDonation.photos && selectedDonation.photos.length > 0 && (
                    <div style={{ marginTop: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      {selectedDonation.photos.map((url: string, i: number) => (
                        <img src={url} alt="donation" key={i} style={{ maxWidth: '120px', maxHeight: '120px', borderRadius: '12px', boxShadow: '0 2px 8px #007bff22' }} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      {/* Modal for donation form */}
      {showModal && (
        <div className="modal-bg">
          <div className="modal-card">
            <h3>Donate Food</h3>
            <form onSubmit={handleSubmit} className="signup-form">
              <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
              <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
              <div className="form-row">
                <select name="food_type" value={form.food_type} onChange={handleChange} required>
                  <option value="prepared">Prepared</option>
                  <option value="raw">Raw</option>
                  <option value="cooked">Cooked</option>
                  <option value="bakery">Bakery</option>
                </select>
                <select name="veg_nonveg" value={form.veg_nonveg} onChange={handleChange} required>
                  <option value="veg">Veg</option>
                  <option value="nonveg">Non-Veg</option>
                </select>
              </div>
              <div className="form-row">
                <input name="quantity" type="number" placeholder="Quantity" value={form.quantity} onChange={handleChange} required />
                <input name="quantity_unit" placeholder="Quantity Unit (e.g., meals, kg)" value={form.quantity_unit} onChange={handleChange} required />
              </div>
              <input name="best_before" type="datetime-local" placeholder="Best Before" value={form.best_before} onChange={handleChange} />
              <div className="form-row">
                <input name="pickup_ready_from" type="datetime-local" placeholder="Pickup Ready From" value={form.pickup_ready_from} onChange={handleChange} required />
                <input name="pickup_ready_until" type="datetime-local" placeholder="Pickup Ready Until" value={form.pickup_ready_until} onChange={handleChange} required />
              </div>
              <div className="form-row">
                <input name="location_lat" type="text" placeholder="Latitude" value={form.location_lat} onChange={handleChange} required />
                <input name="location_lng" type="text" placeholder="Longitude" value={form.location_lng} onChange={handleChange} required />
              </div>
              <input name="address" placeholder="Address" value={form.address} onChange={handleChange} required />
              <input
                name="photos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleChange}
                style={{ background: '#fff', color: '#23272f', borderRadius: '6px', padding: '0.5rem' }}
              />
              <select name="status" value={form.status} onChange={handleChange} required>
                <option value="open">Open</option>
                <option value="reserved">Reserved</option>
                <option value="collected">Collected</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button type="submit">Submit</button>
                <button type="button" onClick={() => setShowModal(false)} style={{ background: '#dc3545' }}>Cancel</button>
              </div>
              {error && <div className="error-message">{error}</div>}
            </form>
          </div>
        </div>
      )}

      {/* Floating Action Button for Donate */}
      <button className="fab-donate" title="Add Donation" onClick={() => setShowModal(true)}>
        <span style={{fontWeight: 900, fontSize: '2.2rem', lineHeight: 1, marginTop: '-2px'}}>+</span>
      </button>
    </div>
  );
};

export default Dashboard;
