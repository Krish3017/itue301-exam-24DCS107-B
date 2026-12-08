import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../services/api';

function BookParcelPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadHubs() {
      try {
        const response = await fetchHubs();
        if (!isMounted) return;
        const operationalHubs = (response.data.hubs || []).filter((hub) => hub.isOperational);
        setHubs(operationalHubs);
        if (operationalHubs.length > 0) {
          setOriginHubId(operationalHubs[0]._id);
        }
      } catch (err) {
        if (!isMounted) return;
        setError('Unable to load operational hubs.');
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derive estimated charge directly during render (no separate state)
  const numericWeight = Number(weightKg);
  let estimatedCharge = 0;
  if (!Number.isNaN(numericWeight) && numericWeight > 0) {
    const baseCharge = 50 + 20 * numericWeight;
    estimatedCharge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const response = await bookParcel({
        originHubId,
        destinationCity,
        weightKg: Number(weightKg),
        serviceType,
      });

      setBookedTrackingId(response.data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: '640px' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">Schedule a shipment from any operational SwiftParcel hub.</p>
        </div>
      </div>

      <div className="card">
        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          {bookedTrackingId && (
            <div className="alert alert-success">
              Parcel booked successfully! Your Tracking ID is{' '}
              <strong>{bookedTrackingId}</strong>.
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="originHub">
              Origin Hub
            </label>
            <select
              id="originHub"
              className="form-select"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading && <option value="">Loading operational hubs…</option>}
              {!hubsLoading && hubs.length === 0 && (
                <option value="">No operational hubs available</option>
              )}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city} - {hub.pincode})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="destinationCity">
              Destination City
            </label>
            <input
              id="destinationCity"
              type="text"
              className="form-input"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="weightKg">
              Weight (kg)
            </label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <span className="form-label">Service Type</span>
            <div className="radio-group">
              <label className={`radio-option ${serviceType === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                Standard
              </label>

              <label className={`radio-option ${serviceType === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                Express (1.5x)
              </label>
            </div>
          </div>

          <div className="estimate-box">
            <span className="estimate-label">Estimated Charge</span>
            <span className="estimate-value">₹{estimatedCharge}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading || hubs.length === 0}
          >
            {submitting ? 'Booking Parcel…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookParcelPage;
