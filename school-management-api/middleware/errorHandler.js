const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Default error
  let error = {
    success: false,
    message: 'Internal Server Error'
  };

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    error.message = 'Duplicate entry';
    return res.status(409).json(error);
  }

  if (err.code === 'ER_NO_SUCH_TABLE') {
    error.message = 'Database table not found';
    return res.status(500).json(error);
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    error.message = 'Validation Error';
    error.errors = err.details;
    return res.status(400).json(error);
  }

  // Default 500 error
  res.status(500).json(error);
};

module.exports = errorHandler;