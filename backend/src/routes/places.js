const router = require('express').Router();
const axios  = require('axios');
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 });

const NOMINATIM = 'https://nominatim.openstreetmap.org';
const HEADERS   = { 'User-Agent': 'TourIQ/1.0 (tourism-app)' };

const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const OVERPASS = OVERPASS_MIRRORS[0];

// GET /api/places/search?query=Paris
router.get('/search', async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ message: 'query required' });

  const key = `search_${query}`;
  if (cache.has(key)) return res.json(cache.get(key));

  try {
    const { data } = await axios.get(`${NOMINATIM}/search`, {
      params: { q: query, format: 'json', limit: 10, addressdetails: 1, extratags: 1 },
      headers: HEADERS,
      timeout: 10000,
    });
    const results = data.map((p) => ({
      place_id:          p.place_id,
      name:              p.display_name.split(',')[0],
      display_name:      p.display_name,
      lat:               parseFloat(p.lat),
      lng:               parseFloat(p.lon),
      type:              p.type,
      category:          p.class,
    }));
    cache.set(key, results);
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/places/details/:placeId
router.get('/details/:placeId', async (req, res) => {
  const key = `details_${req.params.placeId}`;
  if (cache.has(key)) return res.json(cache.get(key));

  try {
    const { data } = await axios.get(`${NOMINATIM}/details`, {
      params: { place_id: req.params.placeId, format: 'json', addressdetails: 1 },
      headers: HEADERS,
      timeout: 10000,
    });
    cache.set(key, data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/places/nearby?lat=&lng=&radius=
router.get('/nearby', async (req, res) => {
  const { lat, lng, radius = 5000 } = req.query;
  if (!lat || !lng) return res.status(400).json({ message: 'lat and lng required' });

  const key = `nearby_${lat}_${lng}_${radius}`;
  if (cache.has(key)) return res.json(cache.get(key));

  const r = parseFloat(radius);
  const overpassQuery = `
    [out:json][timeout:25];
    (
      node["tourism"](around:${r},${lat},${lng});
      node["historic"](around:${r},${lat},${lng});
      node["leisure"="park"](around:${r},${lat},${lng});
      node["amenity"="place_of_worship"](around:${r},${lat},${lng});
    );
    out body 40;
  `;

  try {
    const { data } = await axios.post(
      OVERPASS,
      `data=${encodeURIComponent(overpassQuery)}`,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 30000 }
    );
    const results = (data.elements || [])
      .filter((e) => e.tags?.name)
      .map((e) => ({
        place_id: e.id,
        name:     e.tags.name,
        lat:      e.lat,
        lng:      e.lon,
        type:     e.tags.tourism || e.tags.historic || e.tags.leisure || e.tags.amenity,
        tags:     e.tags,
      }));
    cache.set(key, results);
    res.json(results);
  } catch (err) {
    res.status(502).json({ message: 'Overpass API unavailable. Try again shortly.' });
  }
});

// POST /api/places/overpass  (proxy for frontend Overpass queries)
router.post('/overpass', async (req, res) => {
  const { query, queries } = req.body;
  if (!query && !queries) return res.status(400).json({ message: 'query required' });

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runQuery(q) {
    const cacheKey = `overpass_${Buffer.from(q).toString('base64').slice(0, 80)}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    for (const mirror of OVERPASS_MIRRORS) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const { data } = await axios.post(
            mirror,
            `data=${encodeURIComponent(q)}`,
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'TourIQ/1.0' }, timeout: 30000 }
          );
          const elements = data.elements || [];
          cache.set(cacheKey, elements);
          return elements;
        } catch (err) {
          if (err.response?.status === 429) await delay(attempt * 1500);
        }
      }
    }
    return []; // all mirrors failed — return empty, not an error
  }

  try {
    if (Array.isArray(queries)) {
      const seen = new Set();
      const results = await Promise.all(queries.map(q => runQuery(q)));
      const all = [];
      for (const els of results) {
        for (const el of els) {
          if (!seen.has(el.id)) {
            seen.add(el.id);
            all.push(el);
          }
        }
      }
      return res.json({ elements: all });
    }
    const elements = await runQuery(query);
    res.json({ elements });
  } catch (err) {
    res.status(502).json({ message: 'Overpass API unavailable.' });
  }
});

module.exports = router;
