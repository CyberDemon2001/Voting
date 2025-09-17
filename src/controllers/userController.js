const prisma = require('../utils/prisma');

// A real app should hash passwords. For this challenge, we'll store it as is.
exports.createUser = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: password, // In a real app: await bcrypt.hash(password, 10)
      },
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: 'User with this email already exists.' });
  }
};

exports.getUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (user) {
      res.status(200).json(user);
    } else {
      res.status(404).json({ error: 'User not found.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'An error occurred.' });
  }
};