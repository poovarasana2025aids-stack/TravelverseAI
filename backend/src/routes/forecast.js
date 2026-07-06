const router = require('express').Router();
const axios = require('axios');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

router.get('/predict', async (req, res) => {
  const { destination, periods = 12 } = req.query;
  try {
    const { data } = await axios.get(`${ML_URL}/predict`, {
      params: { destination, periods },
    });
    res.json(data);
  } catch (err) {
    res.status(502).json({ message: 'ML service unavailable', error: err.message });
  }
});

router.get('/seasonal', async (req, res) => {
  const { destination } = req.query;
  try {
    const { data } = await axios.get(`${ML_URL}/seasonal`, {
      params: { destination },
    });
    res.json(data);
  } catch (err) {
    res.status(502).json({ message: 'ML service unavailable', error: err.message });
  }
});

module.exports = router;
