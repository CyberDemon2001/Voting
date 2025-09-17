require('dotenv').config();
const http = require('http');
const app = require('./app');
const { initializeWebSocket } = require('./services/websocketService');

const PORT = process.env.PORT || 3000;

// Create an HTTP server from the Express app
const server = http.createServer(app);

// Initialize the WebSocket server and attach it to the HTTP server [cite: 34]
initializeWebSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`WebSocket server is running on ws://localhost:${PORT}`);
});