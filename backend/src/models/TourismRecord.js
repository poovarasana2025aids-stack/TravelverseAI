const mongoose = require('mongoose');

const tourismRecordSchema = new mongoose.Schema({
  country:     { type: String, required: true, index: true },
  destination: { type: String, required: true, index: true },
  city:        { type: String },
  year:        { type: Number, required: true, index: true },
  month:       { type: String },
  tourists:    { type: Number, required: true },
  revenue:     { type: Number },
  rating:      { type: Number },
  category:    { type: String, index: true },
}, { timestamps: true });

module.exports = mongoose.model('TourismRecord', tourismRecordSchema);
