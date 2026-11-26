const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// ==========================================
// 1. CREATE NEW BOOKING (Guest App ke liye)
// Link: POST http://localhost:5000/api/bookings/create
// ==========================================
router.post('/create', async (req, res) => {
  try {
    const {
      propertyId,
      guestId,
      hostId,
      checkInDate,
      checkOutDate,
      guestsCount,
      totalPrice,
      paymentMethod
    } = req.body;

    const newBooking = new Booking({
      propertyId,
      guestId,
      hostId,
      checkInDate,
      checkOutDate,
      guestsCount,
      totalPrice,
      paymentMethod: paymentMethod || 'Pay at Property',
      bookingStatus: 'pending'
    });

    await newBooking.save();

    res.status(201).json({
      message: 'Booking request bhej di gayi hai! Host ki confirmation ka intezar karein.',
      booking: newBooking
    });
  } catch (error) {
    res.status(500).json({ message: 'Booking karne mein masla aaya', error: error.message });
  }
});

// ==========================================
// 2. GET GUEST BOOKINGS (Guest App -> My Trips)
// Link: GET http://localhost:5000/api/bookings/guest/:guestId
// ==========================================
router.get('/guest/:guestId', async (req, res) => {
  try {
    const bookings = await Booking.find({ guestId: req.params.guestId })
      .populate('propertyId', 'title city address images pricePerNight')
      .populate('hostId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Bookings lane mein error', error: error.message });
  }
});

// ==========================================
// 3. GET HOST BOOKINGS (Partner App -> Orders)
// Link: GET http://localhost:5000/api/bookings/host/:hostId
// ==========================================
router.get('/host/:hostId', async (req, res) => {
  try {
    const bookings = await Booking.find({ hostId: req.params.hostId })
      .populate('propertyId', 'title city pricePerNight')
      .populate('guestId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Host bookings lane mein error', error: error.message });
  }
});

// ==========================================
// 4. UPDATE BOOKING STATUS (Confirm / Cancel)
// Link: PUT http://localhost:5000/api/bookings/status/:id
// ==========================================
router.put('/status/:id', async (req, res) => {
  try {
    const { bookingStatus } = req.body; // 'confirmed', 'cancelled', ya 'completed'

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { bookingStatus },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ message: 'Booking nahi mili' });
    }

    res.status(200).json({
      message: `Booking status ab '${bookingStatus}' ho gaya hai.`,
      booking: updatedBooking
    });
  } catch (error) {
    res.status(500).json({ message: 'Status update error', error: error.message });
  }
});

// ==========================================
// 5. GET ALL BOOKINGS (Admin Panel ke liye)
// Link: GET http://localhost:5000/api/bookings/admin/all
// ==========================================
router.get('/admin/all', async (req, res) => {
  try {
    const allBookings = await Booking.find()
      .populate('propertyId', 'title city')
      .populate('guestId', 'name phone')
      .populate('hostId', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json(allBookings);
  } catch (error) {
    res.status(500).json({ message: 'Admin bookings error', error: error.message });
  }
});

module.exports = router;