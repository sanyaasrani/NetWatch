
const mongoose = require("mongoose");

const packetSchema = new mongoose.Schema({
    sourceIp: {
        type: String,
        required: true
    },
    destinationIp: {
        type: String,
        required: true
    },
    protocol: {
        type: String,
        required: true
    },
    sourcePort: {
        type: Number,
        default: null
    },
    destinationPort: {
        type: Number,
        default: null
    },
    size: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Packet", packetSchema);
