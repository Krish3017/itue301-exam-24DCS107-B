import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchHubs, updateHub, updateParcelStatus } from '../services/api';

const NEXT_STATUS_OPTIONS = ['in-transit', 'out-for-delivery', 'delivered'];

function AgentPanel() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubMessage, setHubMessage] = useState('');
  const [hubError, setHubError] = useState('');

  const [parcelIdInput, setParcelIdInput] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadHubs() {
      try {
        const response = await fetchHubs();
        if (!isMounted) return;
        setHubs(response.data.hubs || []);
      } catch (err) {
        if (!isMounted) return;
        setHubError('Failed to load hubs.');
      } finally {
        if (isMounted) setHubsLoading(false);
      }
    }

    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleToggleHub(hub) {
    setHubMessage('');
    setHubError('');

    try {
      const response = await updateHub(hub._id, { isOperational: !hub.isOperational });
      const updated = response.data.hub;
      setHubs((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
      setHubMessage(`Updated "${updated.name}" to ${updated.isOperational ? 'Operational' : 'Inactive'}.`);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setHubError(err.response?.data?.message || 'Failed to update hub.');
    }
  }

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');
    setStatusLoading(true);

    try {
      const response = await updateParcelStatus(parcelIdInput.trim(), nextStatus);
      const updated = response.data.parcel;
      setStatusMessage(
        `Parcel ${updated.trackingId} status updated to "${updated.status}".`
      );
      setParcelIdInput('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setStatusError(err.response?.data?.message || 'Failed to update parcel status.');
    } finally {
      setStatusLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Panel</h1>
          <p className="page-subtitle">Manage courier hubs and advance parcel delivery statuses.</p>
        </div>
      </div>

      <div className="agent-grid">
        <section className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Hub Management</h2>
          <p className="page-subtitle">Toggle operational status for dispatch hubs.</p>

          {hubMessage && (
            <div className="alert alert-success" style={{ marginTop: '12px' }}>
              {hubMessage}
            </div>
          )}
          {hubError && (
            <div className="alert alert-error" style={{ marginTop: '12px' }}>
              {hubError}
            </div>
          )}

          {hubsLoading ? (
            <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading hubs…</p>
          ) : (
            <div className="hub-list">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-row">
                  <div>
                    <div className="hub-name">{hub.name}</div>
                    <div className="hub-meta">
                      {hub.city} • {hub.pincode} •{' '}
                      <strong>{hub.isOperational ? 'Operational' : 'Inactive'}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleHub(hub)}
                  >
                    {hub.isOperational ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Parcel Status Update</h2>
          <p className="page-subtitle">
            Advance a parcel along: booked → in-transit → out-for-delivery → delivered.
          </p>

          <form className="form-stack" style={{ marginTop: '16px' }} onSubmit={handleStatusUpdate}>
            {statusMessage && <div className="alert alert-success">{statusMessage}</div>}
            {statusError && <div className="alert alert-error">{statusError}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="parcelIdInput">
                Tracking ID or Parcel ID
              </label>
              <input
                id="parcelIdInput"
                type="text"
                className="form-input"
                value={parcelIdInput}
                onChange={(e) => setParcelIdInput(e.target.value)}
                placeholder="e.g. SP173... or MongoDB _id"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="nextStatus">
                Next Status
              </label>
              <select
                id="nextStatus"
                className="form-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {NEXT_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={statusLoading}>
              {statusLoading ? 'Updating…' : 'Update Parcel Status'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default AgentPanel;
