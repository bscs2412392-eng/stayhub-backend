const express = require('express');
const router = express.Router();
const User = require('../models/User');

// 1. REGISTER USER
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Is Email ya Phone number par pehle se account mojood hai.' });
    }

    const newUser = new User({
      name,
      email,
      phone,
      password,
      role: role || 'guest'
    });

    await newUser.save();
    res.status(201).json({ message: 'Account ban gaya! Ab Login karein.', user: newUser });
  } catch (error) {
    res.status(500).json({ message: 'Register error', error: error.message });
  }
});

// 2. LOGIN USER (Email ya Phone dono se)
router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;

    const user = await User.findOne({
      $or: [
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : [])
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'Is Email ya Phone number par koi account nahi mila. Pehle Register karein.' });
    }

    if (user.password !== password) {
      return res.status(401).json({ message: 'Password ghalat hai.' });
    }

    res.status(200).json({
      message: 'Login kamyab!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login error', error: error.message });
  }
});

module.exports = router;