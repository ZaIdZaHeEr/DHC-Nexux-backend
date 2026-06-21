const Meeting = require('../models/Meeting');

// @desc    Schedule a new meeting (with double-booking check)
// @route   POST /api/meetings
// @access  Private
exports.createMeeting = async (req, res) => {
    try {
        const { title, description, participant, startTime, endTime } = req.body;
        const organizerId = req.user.id;

        const start = new Date(startTime);
        const end = new Date(endTime);

        if (start >= end) {
            return res.status(400).json({ success: false, message: 'Start time must be before end time.' });
        }

        // Conflict Detection Algorithm: Look for an overlapping, non-rejected meeting
        const overlappingMeeting = await Meeting.findOne({
            status: { $ne: 'rejected' }, // ignore rejected requests
            $or: [
                { organizer: organizerId },
                { participant: organizerId },
                { organizer: participant },
                { participant: participant }
            ],
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } }
            ]
        });

        if (overlappingMeeting) {
            return res.status(400).json({ 
                success: false, 
                message: 'Double-booking conflict detected! Either you or the participant is already busy during this time frame.' 
            });
        }

        const meeting = await Meeting.create({
            title,
            description,
            organizer: organizerId,
            participant,
            startTime: start,
            endTime: end
        });

        res.status(201).json({ success: true, data: meeting });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get all meetings for the logged-in user
// @route   GET /api/meetings
// @access  Private
exports.getMyMeetings = async (req, res) => {
    try {
        const userId = req.user.id;

        // Retrieve meetings where user is either organizer or participant
        const meetings = await Meeting.find({
            $or: [{ organizer: userId }, { participant: userId }]
        })
        .populate('organizer', 'name email role')
        .populate('participant', 'name email role')
        .sort({ startTime: 1 });

        res.status(200).json({ success: true, count: meetings.length, data: meetings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update meeting status (Accept/Reject)
// @route   PUT /api/meetings/:id
// @access  Private
exports.updateMeetingStatus = async (req, res) => {
    try {
        const { status } = req.body; // should be 'accepted' or 'rejected'
        const meetingId = req.params.id;

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status update option.' });
        }

        const meeting = await Meeting.findById(meetingId);

        if (!meeting) {
            return res.status(404).json({ success: false, message: 'Meeting invitation not found.' });
        }

        // Only the designated participant can accept or reject it
        if (meeting.participant.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'You are not authorized to update this status.' });
        }

        meeting.status = status;
        await meeting.save();

        res.status(200).json({ success: true, data: meeting });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};