// Import mongoose library for schema and model creation
const mongoose = require('mongoose');

// Define the User schema with required fields
const userSchema = new mongoose.Schema({
  // User's first name - required field of type String
  firstName: {
    type: String,
    required: true,
  },
  // User's last name - required field of type String
  lastName: {
    type: String,
    required: true,
  },
  // User's email address - required and must be unique
  email: {
    type: String,
    required: true,
    unique: true,
  },
  // User's age - optional field of type Number
  age: {
    type: Number,
  },
  // Timestamps - automatically tracks creation and update times
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the User model based on the schema
module.exports = mongoose.model('User', userSchema);
