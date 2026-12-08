const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const cache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

async function getHubs(req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs, 60);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateHub(req, res, next) {
  try {
    const { name, city, pincode, isOperational } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;
    if (isOperational !== undefined) updates.isOperational = isOperational;

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHubs,
  updateHub,
};
