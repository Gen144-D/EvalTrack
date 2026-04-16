const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

// Login route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Normalize email search to handle case sensitivity and whitespace
    const searchEmail = email.trim().toLowerCase();
    const searchPassword = password.trim();
    
    const user = await User.findOne({ email: searchEmail });
    
    if (!user) {
      console.log(`Login failed: User not found for email: ${searchEmail}`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password using bcrypt
    let isMatch = false;
    try {
      // First try bcrypt compare
      isMatch = await bcrypt.compare(searchPassword, user.password);
      
      // If bcrypt fails but password is not a valid hash format, try plaintext comparison
      if (!isMatch && !user.password.startsWith('$2b$')) {
        isMatch = user.password === searchPassword;
      }
    } catch (e) {
      // Fallback for plaintext passwords (if bcrypt.compare throws)
      isMatch = user.password === searchPassword;
    }

    if (!isMatch) {
      console.log(`Login failed: Password mismatch for email: ${searchEmail}`);
      console.log(`Provided: "${searchPassword}", DB stored: "${user.password}"`);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log(`Login success: ${searchEmail} (${user.role})`);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      program: user.program
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

// Register route
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password required' });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Hash password for security
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ 
      _id: new mongoose.Types.ObjectId().toString(),
      name, 
      email: normalizedEmail, 
      password: hashedPassword, 
      role: role || 'student' 
    });
    await user.save();

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
