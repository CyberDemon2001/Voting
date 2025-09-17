const WebSocket = require('ws');
const prisma = require('../utils/prisma');

const pollSubscriptions = new Map();

let wss;

function initializeWebSocket(server) {
  wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    console.log('Client connected');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        if (data.type === 'subscribe' && data.pollId) {
          subscribeClientToPoll(ws, data.pollId);
        }
      } catch (error) {
        console.error('Failed to parse message or invalid format:', message);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
      
      pollSubscriptions.forEach((clients, pollId) => {
        if (clients.has(ws)) {
          clients.delete(ws);
          if (clients.size === 0) {
            pollSubscriptions.delete(pollId);
          }
        }
      });
    });
  });
}

function subscribeClientToPoll(ws, pollId) {
  if (!pollSubscriptions.has(pollId)) {
    pollSubscriptions.set(pollId, new Set());
  }
  pollSubscriptions.get(pollId).add(ws);
  console.log(`Client subscribed to poll ${pollId}`);
}

async function broadcastPollUpdates(pollId) {
  const subscribedClients = pollSubscriptions.get(pollId);
  if (!subscribedClients || subscribedClients.size === 0) {
    return;
  }

  
  const poll = await prisma.poll.findUnique({
    where: { id: pollId },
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

  if (!poll) return;

  const response = {
    type: 'poll-update',
    poll: {
      id: poll.id,
      question: poll.question,
      options: poll.options.map(opt => ({
        id: opt.id,
        text: opt.text,
        voteCount: opt._count.votes,
      })),
    }
  };

  subscribedClients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(response));
    }
  });
}

module.exports = {
  initializeWebSocket,
  broadcastPollUpdates,
};