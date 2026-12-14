const express = require('express');
const {
  createClaim,
  getMyClaims,
  getItemClaims,
  updateClaimStatus,
} = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createClaim);
router.get('/my', protect, getMyClaims);
router.get('/item/:itemId', protect, getItemClaims);
router.patch('/:id/status', protect, updateClaimStatus);

module.exports = router;
