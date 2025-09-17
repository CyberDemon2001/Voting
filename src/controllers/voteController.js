const prisma = require('../utils/prisma');
const { broadcastPollUpdates } = require('../services/websocketService');

exports.submitVote = async (req, res) => {
  const { userId, pollOptionId } = req.body;

  try {
    // 1. Find which poll this option belongs to
    const pollOption = await prisma.pollOption.findUnique({
      where: { id: pollOptionId },
      select: { pollId: true },
    });

    if (!pollOption) {
      return res.status(404).json({ error: 'Poll option not found.' });
    }
    const { pollId } = pollOption;

    // 2. Check if the user has already voted on this poll
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId,
        pollOption: {
          pollId: pollId,
        },
      },
    });

    if (existingVote) {
      return res.status(400).json({ error: 'User has already voted on this poll.' });
    }

    // 3. Create the new vote
    const newVote = await prisma.vote.create({
      data: {
        userId,
        pollOptionId,
      },
    });

    // 4. Broadcast the update to all connected clients for that specific poll [cite: 35]
    broadcastPollUpdates(pollId);

    res.status(201).json(newVote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'An error occurred while submitting the vote.' });
  }
};