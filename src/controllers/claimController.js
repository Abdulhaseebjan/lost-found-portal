const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Item = require('../models/Item');

const createClaim = async (req, res) => {
  try {
    const { itemId, message } = req.body || {};

    if (!itemId || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide item ID and message',
      });
    }

    if (typeof itemId !== 'string' || !mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID',
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    if (item.reportType !== 'found') {
      return res.status(400).json({
        success: false,
        message: 'Claims can only be submitted for found items',
      });
    }

    if (item.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This item is not available for claims',
      });
    }

    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot claim your own item',
      });
    }

    const existingClaim = await Claim.findOne({
      item: item._id,
      claimant: req.user._id,
    });

    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: 'You have already claimed this item',
      });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: req.user._id,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Claim submitted successfully',
      claim,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already claimed this item',
      });
    }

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

const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .sort({ createdAt: -1 })
      .populate('item', 'title image status reportType');

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const getItemClaims = async (req, res) => {
  const { itemId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(itemId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid item ID',
    });
  }

  try {
    const item = await Item.findById(itemId);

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
        message: 'You cannot view claims for this item',
      });
    }

    const claims = await Claim.find({ item: item._id })
      .sort({ createdAt: -1 })
      .populate('claimant', 'name email');

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

const updateClaimStatus = async (req, res) => {
  const claimId = req.params.id;
  const status = req.body ? req.body.status : undefined;

  if (!mongoose.Types.ObjectId.isValid(claimId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid claim ID',
    });
  }

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Status must be approved or rejected',
    });
  }

  try {
    const claim = await Claim.findById(claimId).populate('item');

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found',
      });
    }

    if (!claim.item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    const isOwner = claim.item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You cannot manage this claim',
      });
    }

    if (claim.status === 'approved' || claim.status === 'rejected') {
      return res.status(400).json({
        success: false,
        message: 'This claim has already been processed',
      });
    }

    claim.status = status;

    if (status === 'approved') {
      claim.item.status = 'claimed';
      await claim.item.save();
      await Claim.updateMany(
        {
          item: claim.item._id,
          _id: { $ne: claim._id },
          status: 'pending',
        },
        { status: 'rejected' },
      );
    }

    await claim.save();

    return res.status(200).json({
      success: true,
      message: `Claim ${status} successfully`,
      claim,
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

module.exports = {
  createClaim,
  getMyClaims,
  getItemClaims,
  updateClaimStatus,
};
