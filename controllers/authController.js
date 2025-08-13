const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d'
  });
};

// Enhanced response handler
const sendResponse = (res, status, success, message, data = null) => {
  const response = { success, message };
  if (data) response.data = data;
  if (!success && process.env.NODE_ENV === 'development' && data?.error) {
    response.error = data.error;
  }
  return res.status(status).json(response);
};

// Register a new user
const register = async (req, res) => {
  const { username, email, password, country, phone } = req.body;
  
  if (!username || !email || !password) {
    return sendResponse(res, 400, false, 'Please provide username, email, and password');
  }
  
  try {
    const existingUser = await User.findOne({ where: { email } });
    
    if (existingUser) {
      return sendResponse(res, 400, false, 'User already exists with this email');
    }
    
    const user = await User.create({ username, email, password, country, phone });
    const token = generateToken(user.id);
    
    return sendResponse(res, 201, true, 'Registration successful', {
      token,
      user: {
        _id: user.id,  // Changed to _id for MongoDB/Mongoose compatibility
        username: user.username,
        email: user.email,
        country: user.country,
        phone: user.phone,
        createdAt: user.created_at  // Consistent naming
      }
    });
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    return sendResponse(res, 500, false, 'Server error during registration', {
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Login user
const login = async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return sendResponse(res, 400, false, 'Please provide email and password');
  }
  
  try {
    const user = await User.findOne({ where: { email } });
    
    if (!user || !(await user.comparePassword(password))) {
      return sendResponse(res, 401, false, 'Invalid credentials');
    }
    
    const token = generateToken(user.id);
    
    return sendResponse(res, 200, true, 'Login successful', {
      token,
      user: {
        _id: user.id,  // Changed to _id
        username: user.username,
        email: user.email,
        country: user.country,
        phone: user.phone,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error.message);
    return sendResponse(res, 500, false, 'Server error during login', {
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get current user profile
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return sendResponse(res, 404, false, 'User not found');
    }
    
    return sendResponse(res, 200, true, 'Profile retrieved successfully', {
      user: {
        _id: user.id,
        username: user.username,
        email: user.email,
        country: user.country,
        phone: user.phone,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    console.error('❌ Get profile error:', error.message);
    return sendResponse(res, 500, false, 'Server error fetching profile', {
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  register,
  login,
  getMe
};