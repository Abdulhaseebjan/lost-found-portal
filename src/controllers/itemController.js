const mongoose = require('mongoose');
const Item = require('../models/Item');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      reportType,
      location,
      date,
    } = req.body || {};

    if (!title || !description || !category || !reportType || !location || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const item = await Item.create({
      title,
      description,
      category,
      reportType,
      location,
      date,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      reportedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Item created successfully',
      item,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const getItems = async (req, res) => {
  try {
    const filters = {};
    const { search, category, reportType, status, location } = req.query;

    if (typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filters.$or = [
        { title: searchRegex },
        { description: searchRegex },
      ];
    }

    if (typeof category === 'string' && category) {
      filters.category = category;
    }

    if (typeof reportType === 'string' && reportType) {
      filters.reportType = reportType;
    }

    if (typeof status === 'string' && status) {
      filters.status = status;
    }

    if (typeof location === 'string' && location.trim()) {
      filters.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    const items = await Item.find(filters)
      .sort({ createdAt: -1 })
      .populate('reportedBy', 'name email');

    return res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const getItemById = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID',
    });
  }

  try {
    const item = await Item.findById(req.params.id)
      .populate('reportedBy', 'name email');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    return res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const updateItem = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID',
    });
  }

  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update this item',
      });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'reportType',
      'location',
      'date',
      'status',
    ];
    const updateFields = req.body || {};

    for (const field of allowedFields) {
      if (updateFields[field] !== undefined) {
        item[field] = updateFields[field];
      }
    }

    if (req.file) {
      item.image = `/uploads/${req.file.filename}`;
    }

    await item.save();

    return res.status(200).json({
      success: true,
      message: 'Item updated successfully',
      item,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const deleteItem = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID',
    });
  }

  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete this item',
      });
    }

    await item.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Item deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
};
