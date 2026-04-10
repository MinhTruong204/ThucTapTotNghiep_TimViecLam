const express = require('express');
const router = express.Router();

// Import routes here
const authRoutes = require('./auth.route');
const userRoutes = require('./user.route');
const jobRoutes = require('./job.route');
const helperRoutes = require('./helper.route');
const reviewRoutes = require('./review.route');
const invoiceRoutes = require('./invoice.route');
const serviceRoutes = require('./service.route');
const metadataRoutes = require('./metadata.route');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/jobs', jobRoutes);
router.use('/helpers', helperRoutes);
router.use('/reviews', reviewRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/services', serviceRoutes);
router.use('/metadata', metadataRoutes);

module.exports = router;
