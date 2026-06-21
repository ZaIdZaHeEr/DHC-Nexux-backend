const express = require('express');
const { createMeeting, getMyMeetings, updateMeetingStatus } = require('../controllers/meetingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Apply the protect middleware globally to all scheduling systems
router.use(protect);

router.route('/')
    .post(createMeeting)
    .get(getMyMeetings);

router.route('/:id')
    .put(updateMeetingStatus);

module.exports = router;