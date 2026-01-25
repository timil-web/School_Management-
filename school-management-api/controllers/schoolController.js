const { pool } = require('../config/database');
const { schoolSchema, listSchoolsSchema } = require('../utils/validation');
const { calculateDistance } = require('../utils/distance');

class SchoolController {
  // Add new school
    async addSchool(req, res) {
    try {
      // Validate input data
      const { error, value } = schoolSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const { name, address, latitude, longitude } = value;

      // Check if school already exists at the same location
      const [existingSchools] = await pool.execute(
        'SELECT id FROM schools WHERE latitude = ? AND longitude = ?',
        [latitude, longitude]
      );

      if (existingSchools.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'A school already exists at this location'
        });
      }

      // Insert new school
      const [result] = await pool.execute(
        'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
        [name, address, latitude, longitude]
      );

      res.status(201).json({
        success: true,
        message: 'School added successfully',
        data: {
          id: result.insertId,
          name,
          address,
          latitude,
          longitude
        }
      });

    } catch (error) {
      console.error('Add school error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

    // List schools sorted by proximity
    async listSchools(req, res) {
    try {
      // Validate query parameters
      const { error, value } = listSchoolsSchema.validate({
        latitude: parseFloat(req.query.latitude),
        longitude: parseFloat(req.query.longitude)
      });

      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.details.map(detail => detail.message)
        });
      }

      const { latitude: userLat, longitude: userLon } = value;

      // Fetch all schools
      const [schools] = await pool.execute(
        'SELECT id, name, address, latitude, longitude FROM schools ORDER BY id'
      );

      if (schools.length === 0) {
        return res.status(200).json({
          success: true,
          message: 'No schools found',
          data: []
        });
      }

      // Calculate distance for each school and sort
      const schoolsWithDistance = schools.map(school => ({
        ...school,
        distance: calculateDistance(userLat, userLon, school.latitude, school.longitude)
      }));

      // Sort by distance (ascending)
      schoolsWithDistance.sort((a, b) => a.distance - b.distance);

      res.status(200).json({
        success: true,
        message: 'Schools retrieved successfully',
        userLocation: {
          latitude: userLat,
          longitude: userLon
        },
        data: schoolsWithDistance
      });

    } catch (error) {
      console.error('List schools error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = new SchoolController();