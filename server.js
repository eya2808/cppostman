// Load environment variables from .env file
require('dotenv').config({ path: './config/.env' });

// Import required libraries
const express = require('express');
const mongoose = require('mongoose');

// Import the User model
const User = require('./models/User');

// Create Express application instance
const app = express();
// Middleware to parse incoming JSON requests
app.use(express.json());

// Connect to MongoDB using the URI from environment variables
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✓ Connected to MongoDB successfully');
  })
  .catch((err) => {
    console.error('✗ MongoDB connection error:', err);
  });

// ============================================
// ROUTE 1: GET - Retrieve all users from database
// ============================================
app.get('/users', async (req, res) => {
  try {
    // Use mongoose find() method to fetch all users
    const users = await User.find();
    
    // Check if users exist
    if (users.length === 0) {
      return res.status(404).json({
        message: 'No users found',
        data: [],
      });
    }
    
    // Return all users with success status
    res.status(200).json({
      message: 'Users retrieved successfully',
      count: users.length,
      data: users,
    });
  } catch (error) {
    // Handle any database errors
    res.status(500).json({
      message: 'Error retrieving users',
      error: error.message,
    });
  }
});

// ============================================
// ROUTE 2: POST - Add a new user to database
// ============================================
app.post('/users', async (req, res) => {
  try {
    // Extract user data from request body
    const { firstName, lastName, email, age } = req.body;
    
    // Validate that required fields are provided
    if (!firstName || !lastName || !email) {
      return res.status(400).json({
        message: 'firstName, lastName, and email are required fields',
      });
    }
    
    // Create a new User document using the User model
    const newUser = new User({
      firstName,
      lastName,
      email,
      age,
    });
    
    // Save the new user to the database
    const savedUser = await newUser.save();
    
    // Return the newly created user with success status
    res.status(201).json({
      message: 'User created successfully',
      data: savedUser,
    });
  } catch (error) {
    // Handle validation errors or database errors
    if (error.code === 11000) {
      // Duplicate email error
      return res.status(400).json({
        message: 'Email already exists',
        error: error.message,
      });
    }
    
    res.status(500).json({
      message: 'Error creating user',
      error: error.message,
    });
  }
});

// ============================================
// ROUTE 3: PUT - Edit/Update a user by ID
// ============================================
app.put('/users/:id', async (req, res) => {
  try {
    // Extract the user ID from URL parameters
    const userId = req.params.id;
    
    // Extract the data to update from request body
    const { firstName, lastName, email, age } = req.body;
    
    // Validate that userId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: 'Invalid user ID format',
      });
    }
    
    // Use mongoose findByIdAndUpdate to update the user
    // The new:true option returns the updated document
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { firstName, lastName, email, age },
      { new: true, runValidators: true }
    );
    
    // Check if user was found
    if (!updatedUser) {
      return res.status(404).json({
        message: 'User not found',
      });
    }
    
    // Return the updated user with success status
    res.status(200).json({
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    // Handle duplicate email or validation errors
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Email already exists',
        error: error.message,
      });
    }
    
    res.status(500).json({
      message: 'Error updating user',
      error: error.message,
    });
  }
});

// ============================================
// ROUTE 4: DELETE - Remove a user by ID
// ============================================
app.delete('/users/:id', async (req, res) => {
  try {
    // Extract the user ID from URL parameters
    const userId = req.params.id;
    
    // Validate that userId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: 'Invalid user ID format',
      });
    }
    
    // Use mongoose findByIdAndDelete to remove the user from database
    const deletedUser = await User.findByIdAndDelete(userId);
    
    // Check if user was found and deleted
    if (!deletedUser) {
      return res.status(404).json({
        message: 'User not found',
      });
    }
    
    // Return success message with the deleted user data
    res.status(200).json({
      message: 'User deleted successfully',
      data: deletedUser,
    });
  } catch (error) {
    // Handle any errors during deletion
    res.status(500).json({
      message: 'Error deleting user',
      error: error.message,
    });
  }
});

// Start the Express server on the specified port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log('📝 Available routes:');
  console.log(`   GET    http://localhost:${PORT}/users`);
  console.log(`   POST   http://localhost:${PORT}/users`);
  console.log(`   PUT    http://localhost:${PORT}/users/:id`);
  console.log(`   DELETE http://localhost:${PORT}/users/:id`);
  console.log('');
});
