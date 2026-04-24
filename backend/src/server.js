require("dotenv").config();
const http = require("http");
const app = require("./app");
const { connectDatabase } = require("./config/database");
const { initializeSocket } = require("./sockets");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = initializeSocket(server);

app.set("io", io);

connectDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server", error);
    process.exit(1);
  });