const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 100,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 1000,
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Documents', 'Clothing', 'Bags', 'Keys', 'Other'],
  },
  reportType: {
    type: String,
    required: true,
    enum: ['lost', 'found'],
  },
  location: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150,
  },
  date: {
    type: Date,
    required: true,
  },
  image: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['open', 'claimed', 'resolved'],
    default: 'open',
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Item', itemSchema);
