const STATUS_COLOR_MAP = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { background: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce' },
  delivered: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f1f5f9', color: '#475569' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <div className="parcel-detail-label">Tracking ID</div>
          <div className="parcel-tracking">{trackingId}</div>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-badge"
            style={{
              backgroundColor: statusStyle.background,
              color: statusStyle.color,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <div className="parcel-detail-label">Destination</div>
          <div className="parcel-detail-value">{destinationCity}</div>
        </div>
        <div>
          <div className="parcel-detail-label">Weight</div>
          <div className="parcel-detail-value">{weightKg} kg</div>
        </div>
        <div>
          <div className="parcel-detail-label">Service</div>
          <div className="parcel-detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </div>
        </div>
        <div>
          <div className="parcel-detail-label">Charge</div>
          <div className="parcel-detail-value">₹{charge}</div>
        </div>
      </div>

      <div className="parcel-card-footer">
        <span className="parcel-charge">₹{charge}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}

export default ParcelCard;
