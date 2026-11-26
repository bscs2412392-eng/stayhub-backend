const express = require('express');
const router = express.Router();
const Property = require('../models/Property');

// 1. ADD NEW PROPERTY (Partner App se)
router.post('/add', async (req, res) => {
  try {
    const newProperty = new Property({
      ...req.body,
      status: 'pending'
    });
    await newProperty.save();
    res.status(201).json({
      message: 'Property add ho gayi! Admin approval ke baad live hogi.',
      property: newProperty
    });
  } catch (error) {
    res.status(500).json({ message: 'Property add error', error: error.message });
  }
});

// 2. GET ALL APPROVED PROPERTIES (Guest App ke liye)
router.get('/approved', async (req, res) => {
  try {
    const { city, type } = req.query;
    let filter = { status: 'approved' };

    if (city && city.trim() !== '') {
      filter.city = { $regex: city.trim(), $options: 'i' };
    }
    if (type && type !== 'All' && type.trim() !== '') {
      filter.propertyType = type;
    }

    const properties = await Property.find(filter).populate('hostId', 'name phone');
    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Fetch approved error', error: error.message });
  }
});

// 3. GET ALL PROPERTIES (Admin & Partner App ke liye)
router.get('/admin/all', async (req, res) => {
  try {
    const properties = await Property.find().populate('hostId', 'name email phone');
    res.status(200).json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Admin fetch error', error: error.message });
  }
});

// 4. APPROVE OR REJECT PROPERTY (Admin App se)
router.put('/admin/status/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Property.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Property nahi mili' });
    }
    res.status(200).json({
      message: `Property status ab ${status} ho gaya hai!`,
      property: updated
    });
  } catch (error) {
    res.status(500).json({ message: 'Status update error', error: error.message });
  }
});

module.exports = router;