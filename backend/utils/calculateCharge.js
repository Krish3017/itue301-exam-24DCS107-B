function calculateCharge(weightKg, serviceType = 'standard') {
  let charge = 50 + 20 * Number(weightKg);
  if (serviceType === 'express') {
    charge = charge * 1.5;
  }
  return Math.round(charge);
}

module.exports = calculateCharge;
