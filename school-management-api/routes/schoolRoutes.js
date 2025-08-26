const express = require('express');
const router = express.Router();
const schoolController = require('../controllers/schoolController');

// Add school endpoint
router.post('/addSchool', schoolController.addSchool);

// List schools endpoint
router.get('/listSchools', schoolController.listSchools);

module.exports = router;
