const prisma = require('../utils/prisma');

exports.createPoll = async (req, res) => {
  const { question, creatorId, options } = req.body; // options is an array of strings
  try {
    const poll = await prisma.poll.create({
      data: {
        question,
        creatorId,
        options: {
          create: options.map(text => ({ text })),
        },
      },
      include: {
        options: true,
      },
    });
    res.status(201).json(poll);
  } catch (error) {
    res.status(400).json({ error: 'Invalid data or creator does not exist.' });
  }
};

exports.getPoll = async (req, res) => {
  const { id } = req.params;
  try {
    const poll = await prisma.poll.findUnique({
      where: { id },
      include: {
        options: {
          include: {
            _count: {
              select: { votes: true },
            },
          },
        },
      },
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found.' });
    }

    const formattedPoll = {
      id: poll.id,
      question: poll.question,
      options: poll.options.map(opt => ({
        id: opt.id,
        text: opt.text,
        voteCount: opt._count.votes,
      })),
    };

    res.status(200).json(formattedPoll);
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.' });
  }
};