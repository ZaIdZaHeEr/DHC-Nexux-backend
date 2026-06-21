const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const connectDB = require("./config/db.js");

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// Ensure uploads folder exists cleanly on launch
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

app.use(cors());
app.use(express.json());

// Make Uploads static folder publicly accessible for frontend view rendering
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Base Test Endpoint
app.get("/", (req, res) => {
  res.send("Nexus Core Backend Platform is fully operational.");
});

// Mount Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/meetings", require("./routes/meetingRoutes"));
app.use("/api/documents", require("./routes/documentRoutes"));

// Socket.io WebRTC Signaling Connection
io.on("connection", (socket) => {
  console.log(`User connected to signaling server: ${socket.id}`);
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit("user-connected", socket.id);
  });
  socket.on("video-offer", ({ roomId, sdp }) => {
    socket.to(roomId).emit("video-offer", { sdp, sender: socket.id });
  });
  socket.on("video-answer", ({ roomId, sdp }) => {
    socket.to(roomId).emit("video-answer", { sdp, sender: socket.id });
  });
  socket.on("ice-candidate", ({ roomId, candidate }) => {
    socket.to(roomId).emit("ice-candidate", { candidate, sender: socket.id });
  });
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
});
