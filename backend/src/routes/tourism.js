const router = require('express').Router();
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 });
const staticData = require('../data/tourismData');

// Use MongoDB if connected, else static data
function getData() {
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      const TourismRecord = require('../models/TourismRecord');
      return TourismRecord.find().lean();
    }
  } catch (_) {}
  return Promise.resolve(staticData);
}

// GET /api/tourism/stats
router.get('/stats', async (req, res) => {
  try {
    const cached = cache.get('stats');
    if (cached) return res.json(cached);

    const data = await getData();
    const totalTourists = data.reduce((s, d) => s + d.tourists, 0);
    const totalRevenue  = data.reduce((s, d) => s + (d.revenue || 0), 0);

    // Top destinations — pick highest tourist record per destination
    const destMap = {};
    data.forEach((d) => {
      if (!destMap[d.destination] || d.tourists > destMap[d.destination].tourists)
        destMap[d.destination] = d;
    });
    const topDestinations = Object.values(destMap)
      .sort((a, b) => b.tourists - a.tourists)
      .slice(0, 10);

    // Growth rate: compare latest two years
    const years = [...new Set(data.map((d) => d.year))].sort();
    let growthRate = 0;
    if (years.length >= 2) {
      const last = data.filter((d) => d.year === years[years.length - 1]).reduce((s, d) => s + d.tourists, 0);
      const prev = data.filter((d) => d.year === years[years.length - 2]).reduce((s, d) => s + d.tourists, 0);
      growthRate = prev ? +((( last - prev) / prev) * 100).toFixed(2) : 0;
    }

    // By country
    const byCountry = {};
    data.forEach(({ country, tourists }) => {
      if (!byCountry[country]) byCountry[country] = { total: 0, count: 0 };
      byCountry[country].total += tourists;
      byCountry[country].count += 1;
    });

    // By year
    const byYear = {};
    data.forEach(({ year, tourists }) => {
      byYear[year] = (byYear[year] || 0) + tourists;
    });

    // By category
    const byCategory = {};
    data.forEach(({ category, tourists }) => {
      if (category) byCategory[category] = (byCategory[category] || 0) + tourists;
    });

    const result = { totalTourists, totalRevenue, topDestinations, growthRate, byCountry, byYear, byCategory };
    cache.set('stats', result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tourism/destinations
router.get('/destinations', async (req, res) => {
  try {
    const { country, year, category, limit = 50 } = req.query;
    const data = await getData();

    // Deduplicate: best record per destination
    const destMap = {};
    data.forEach((d) => {
      const key = `${d.destination}_${d.country}`;
      if (!destMap[key] || d.tourists > destMap[key].tourists) destMap[key] = d;
    });

    let result = Object.values(destMap);
    if (country)  result = result.filter((d) => d.country.toLowerCase() === country.toLowerCase());
    if (year)     result = result.filter((d) => d.year === parseInt(year));
    if (category) result = result.filter((d) => d.category === category);

    result = result.sort((a, b) => b.tourists - a.tourists).slice(0, parseInt(limit));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tourism/countries
router.get('/countries', async (req, res) => {
  try {
    const data = await getData();
    const countries = [...new Set(data.map((d) => d.country))].sort();
    res.json(countries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tourism/trends
router.get('/trends', async (req, res) => {
  try {
    const { destination, country } = req.query;
    const data = await getData();

    let filtered = data;
    if (destination) filtered = filtered.filter((d) => d.destination.toLowerCase().includes(destination.toLowerCase()));
    if (country)     filtered = filtered.filter((d) => d.country.toLowerCase() === country.toLowerCase());

    const byYear = {};
    filtered.forEach(({ year, tourists }) => {
      byYear[year] = (byYear[year] || 0) + tourists;
    });

    const trend = Object.entries(byYear)
      .map(([year, tourists]) => ({ year: parseInt(year), tourists }))
      .sort((a, b) => a.year - b.year);

    res.json(trend);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tourism/seasonal
router.get('/seasonal', async (req, res) => {
  try {
    const { destination, country } = req.query;
    const data = await getData();

    let filtered = data;
    if (destination) filtered = filtered.filter((d) => d.destination.toLowerCase().includes(destination.toLowerCase()));
    if (country)     filtered = filtered.filter((d) => d.country.toLowerCase() === country.toLowerCase());

    const byMonth = {};
    filtered.forEach(({ month, tourists }) => {
      if (month) byMonth[month] = (byMonth[month] || 0) + tourists;
    });

    res.json(byMonth);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/tourism/categories
router.get('/categories', async (req, res) => {
  try {
    const data = await getData();
    const byCategory = {};
    data.forEach(({ category, tourists }) => {
      if (category) byCategory[category] = (byCategory[category] || 0) + tourists;
    });
    res.json(byCategory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
