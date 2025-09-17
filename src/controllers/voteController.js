const prisma = require('../utils/prisma');
const { broadcastPollUpdates } = require('../services/websocketService');

exports.submitVote = async (req, res) => {
  const { userId, pollOptionId } = req.body;

  try {
     const pollOption = await prisma.pollOption.findUnique({
      where: { id: pollOptionId },
      select: { pollId: true },
    });

    if (!pollOption) {
      return res.status(404).json({ error: 'Poll option not found.' });
    }
    const { pollId } = pollOption;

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

    const newVote = await prisma.vote.create({
      data: {
        userId,
        pollOptionId,
      },
    });

   broadcastPollUpdates(pollId);

    res.status(201).json(newVote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'An error occurred while submitting the vote.' });
  }
};