require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initializeWebSocket } = require('./services/websocketService');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

initializeWebSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`WebSocket server is running on ws://localhost:${PORT}`);
});