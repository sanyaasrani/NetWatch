
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const Packet = require("./models/Packet");
const Device = require("./models/Device");
const Alert = require("./models/Alert");

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://netwatch-frontend-nine.vercel.app"
    ],
    methods: ["GET", "POST"]
}));

app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:5173",
            "https://netwatch-frontend-nine.vercel.app"
        ],
        methods: ["GET", "POST"]
    }
});

// Temporary maps used only for real-time detection
const recentConnections = new Map();
const recentPackets = new Map();

app.get("/", (req, res) => {
    res.send("NetWatch Backend is Running!");
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "NetWatch server is healthy"
    });
});

// REGISTER DEVICE IN MONGODB
app.post("/api/devices/register", async (req, res) => {
    try {
        const {
            deviceName,
            deviceType,
            ipAddress: providedIp
        } = req.body;

        if (!deviceName || !deviceType) {
            return res.status(400).json({
                message: "Device name and type are required"
            });
        }

        const deviceId = deviceName
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-");

        const remoteAddress = req.socket.remoteAddress || "";

        const detectedIp = remoteAddress.startsWith("::ffff:")
            ? remoteAddress.slice(7)
            : remoteAddress;

        const device = await Device.findOneAndUpdate(
            { deviceId },
            {
                deviceId,
                deviceName,
                deviceType,
                ipAddress: providedIp || detectedIp || "Unknown",
                status: "ONLINE",
                lastSeen: new Date()
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        const allDevices = await Device.find().sort({ lastSeen: -1 });

        io.emit("deviceUpdate", allDevices);

        res.status(201).json({
            message: "Device registered successfully",
            device
        });

    } catch (error) {
        console.error("Device registration error:", error);
        res.status(500).json({
            message: "Unable to register device"
        });
    }
});

// GET DEVICES FROM MONGODB
app.get("/api/devices", async (req, res) => {
    try {
        const devices = await Device.find().sort({ lastSeen: -1 });
        res.json(devices);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch devices" });
    }
});

// CREATE AND SAVE SECURITY ALERT
async function createAlert(title, description, severity, sourceIp) {
    try {
        const alert = await Alert.create({
            title,
            description,
            severity,
            sourceIp,
            timestamp: new Date()
        });

        io.emit("newAlert", alert);

        console.log("SECURITY ALERT:", alert);

        return alert;
    } catch (error) {
        console.error("Alert save error:", error);
        return null;
    }
}

// DETECT SUSPICIOUS ACTIVITY
async function detectSuspiciousActivity(packet) {
    const now = Date.now();
    const sourceIp = packet.sourceIp;

    // Possible port scanning detection
    if (!recentConnections.has(sourceIp)) {
        recentConnections.set(sourceIp, []);
    }

    const connections = recentConnections.get(sourceIp);

    connections.push({
        port: packet.destinationPort,
        time: now
    });

    const recent = connections.filter(
        item => now - item.time <= 60000
    );

    recentConnections.set(sourceIp, recent);

    const uniquePorts = new Set(
        recent
            .map(item => item.port)
            .filter(port => port !== null)
    );

    if (uniquePorts.size >= 15) {
        await createAlert(
            "Possible Port Scan",
            `Source ${sourceIp} contacted ${uniquePorts.size} different ports within 60 seconds.`,
            "HIGH",
            sourceIp
        );

        recentConnections.set(sourceIp, []);
    }

    // High packet rate detection
    if (!recentPackets.has(sourceIp)) {
        recentPackets.set(sourceIp, []);
    }

    const packetTimes = recentPackets.get(sourceIp);
    packetTimes.push(now);

    const recentTimes = packetTimes.filter(
        time => now - time <= 10000
    );

    recentPackets.set(sourceIp, recentTimes);

    if (recentTimes.length >= 100) {
        await createAlert(
            "High Traffic Rate",
            `Source ${sourceIp} sent ${recentTimes.length} packets within 10 seconds.`,
            "MEDIUM",
            sourceIp
        );

        recentPackets.set(sourceIp, []);
    }
}

// RECEIVE AND SAVE PACKETS
app.post("/api/packets", async (req, res) => {
    try {
        const {
            sourceIp,
            destinationIp,
            protocol,
            sourcePort,
            destinationPort,
            size,
            timestamp
        } = req.body;

        if (
            !sourceIp ||
            !destinationIp ||
            !protocol ||
            size === undefined
        ) {
            return res.status(400).json({
                message: "Invalid packet data"
            });
        }

        const packet = await Packet.create({
            sourceIp,
            destinationIp,
            protocol,
            sourcePort: sourcePort ?? null,
            destinationPort: destinationPort ?? null,
            size,
            timestamp: timestamp || new Date()
        });

        await detectSuspiciousActivity(packet);

        io.emit("newPacket", packet);

        console.log("New packet saved:", packet._id);

        res.status(201).json({
            message: "Packet saved successfully",
            packet
        });

    } catch (error) {
        console.error("Packet save error:", error);
        res.status(500).json({
            message: "Unable to save packet"
        });
    }
});

// GET PACKETS FROM MONGODB
app.get("/api/packets", async (req, res) => {
    try {
        const packets = await Packet.find()
            .sort({ timestamp: -1 })
            .limit(500);

        res.json(packets);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch packets" });
    }
});

// GET ALERTS FROM MONGODB
app.get("/api/alerts", async (req, res) => {
    try {
        const alerts = await Alert.find()
            .sort({ timestamp: -1 })
            .limit(100);

        res.json(alerts);
    } catch (error) {
        res.status(500).json({ message: "Unable to fetch alerts" });
    }
});

// SOCKET CONNECTION
io.on("connection", async (socket) => {
    console.log("Dashboard connected:", socket.id);

    try {
        const devices = await Device.find().sort({ lastSeen: -1 });
        socket.emit("deviceUpdate", devices);
    } catch (error) {
        console.error("Socket device fetch error:", error);
    }

    socket.on("disconnect", () => {
        console.log("Dashboard disconnected:", socket.id);
    });
});

// ANDROID / LAPTOP REGISTRATION PAGE
app.get("/register", (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>NetWatch Registration</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
                body {
                    font-family: Arial;
                    background: #101827;
                    color: white;
                    text-align: center;
                    padding: 40px 15px;
                }
                input, select, button {
                    padding: 12px;
                    margin: 10px;
                    border-radius: 8px;
                    border: none;
                    width: 85%;
                    max-width: 300px;
                }
                button {
                    background: #14b8a6;
                    color: white;
                    cursor: pointer;
                }
            </style>
        </head>
        <body>
            <h1>NetWatch</h1>
            <p>Register a network device</p>

            <input id="name" placeholder="Device Name"
                   value="Sanya Laptop">

            <br>

            <select id="type">
                <option value="Laptop">Laptop</option>
                <option value="Android">Android</option>
            </select>

            <br>

            <input id="ip" placeholder="Device IP Address"
                   value="10.100.49.92">

            <br>

            <button onclick="registerDevice()">
                Register Device
            </button>

            <p id="result"></p>

            <script>
                async function registerDevice() {
                    const deviceName =
                        document.getElementById("name").value;

                    const deviceType =
                        document.getElementById("type").value;

                    const ipAddress =
                        document.getElementById("ip").value.trim();

                    try {
                        const response = await fetch(
                            "/api/devices/register",
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    deviceName,
                                    deviceType,
                                    ipAddress
                                })
                            }
                        );

                        const data = await response.json();

                        document.getElementById("result").innerText =
                            data.message;

                    } catch (error) {
                        document.getElementById("result").innerText =
                            "Unable to connect to server";
                    }
                }
            </script>
        </body>
        </html>
    `);
});

// START SERVER AFTER DATABASE CONNECTION
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, "0.0.0.0", () => {
            console.log("--------------------------------");
            console.log("NETWATCH BACKEND STARTED");
            console.log("MongoDB Connected");
            console.log("--------------------------------");
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
