const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

function registerNotificationListener() {
  if (isRegistered) {
    return;
  }
  isRegistered = true;

  parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
    try {
      const startTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] start | ${startTimestamp} | Sending SMS for ${trackingId} to ${customerEmail} (Destination: ${destinationCity})`
      );

      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[NOTIFY] done  | ${doneTimestamp} | SMS sent for ${trackingId} to ${customerEmail}`
          );
        } catch (innerErr) {
          console.error('[NOTIFY] error during completion:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] error:', err.message);
    }
  });
}

module.exports = registerNotificationListener;
