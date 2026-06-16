const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

// Home Route
app.get("/", (req, res) => {
    res.send("Smart Warehouse Realtime Server Running");
});

// Socket Connection
io.on("connection", (socket) => {

    console.log("User connected");

    // Send test alert
    socket.emit("alert", {
        type: "temperature",
        message: "High temperature detected in Zone A",
        value: 40,
    });

    socket.on("disconnect", () => {
        console.log("User disconnected");
    });
});

// Start server
server.listen(5000, () => {
    console.log("Realtime server running on port 5000");
});