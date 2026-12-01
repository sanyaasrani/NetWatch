
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import Analytics from "./components/Analytics";
import Devices from "./components/Devices";
import SecurityAlerts from "./components/SecurityAlerts";

const API_URL = "https://netwatch-cp30.onrender.com";

function App() {
  const [packets, setPackets] = useState([]);
  const [devices, setDevices] = useState([]);
  const [connected, setConnected] = useState(false);

  // Controls which page is displayed
  const [activePage, setActivePage] = useState("Overview");

  useEffect(() => {
    fetch(`${API_URL}/api/packets`)
      .then((res) => res.json())
      .then((data) => setPackets(data))
      .catch((err) => console.error("Packet fetch error:", err));

    fetch(`${API_URL}/api/devices`)
      .then((res) => res.json())
      .then((data) => setDevices(data))
      .catch((err) => console.error("Device fetch error:", err));

    const socket = io(API_URL);

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("newPacket", (packet) => {
      setPackets((previous) => [packet, ...previous].slice(0, 500));
    });

    socket.on("deviceUpdate", (updatedDevices) => {
      setDevices(updatedDevices);
    });

    return () => socket.disconnect();
  }, []);

  const tcpCount = packets.filter(
    (p) => p.protocol === "TCP"
  ).length;

  const udpCount = packets.filter(
    (p) => p.protocol === "UDP"
  ).length;

  const icmpCount = packets.filter(
    (p) => p.protocol === "ICMP"
  ).length;

  const sortedPackets = [...packets].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );

  const getProtocolStyle = (protocol) => {
    switch (protocol) {
      case "TCP":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      case "UDP":
        return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
      case "ICMP":
        return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20";
      default:
        return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "-";

    return new Date(timestamp).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      {/* Sidebar navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="flex-1 min-w-0 p-6 md:p-8">

        {/* Analytics Page */}
        {activePage === "Analytics" ? (
  <Analytics packets={packets} />



) : activePage === "Devices" ? (
  <Devices devices={devices} />

        ) : activePage === "Security Alerts" ? (
  <SecurityAlerts />

)       
        : activePage === "Overview" || activePage === "Live Traffic" ? (

          <>
            <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold">
                  {activePage === "Overview"
                    ? "Network Overview"
                    : "Live Network Traffic"}
                </h1>

                <p className="text-slate-400 mt-2">
                  Real-time network traffic monitoring
                </p>
              </div>

              <span
                className={`px-4 py-2 rounded-lg text-sm ${
                  connected
                    ? "bg-green-500/10 text-green-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {connected ? "SOCKET CONNECTED" : "SOCKET DISCONNECTED"}
              </span>
            </header>

            {/* Statistics Cards */}
            {activePage === "Overview" && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                <StatCard
                  title="Total Packets"
                  value={packets.length}
                  subtitle="Captured packets"
                />

                <StatCard
                  title="Registered Devices"
                  value={devices.length}
                  subtitle="Registered endpoints"
                />

                <StatCard
                  title="TCP Traffic"
                  value={tcpCount}
                  subtitle="TCP packets"
                />

                <StatCard
                  title="UDP Traffic"
                  value={udpCount}
                  subtitle="UDP packets"
                />
              </div>
            )}

            {/* Live Traffic Table */}
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    Live Network Traffic
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Latest captured network packets
                  </p>
                </div>

                <div className="flex gap-3 text-sm">
                  <span className="text-yellow-400">
                    ICMP: {icmpCount}
                  </span>
                  <span className="text-slate-400">
                    Showing {Math.min(sortedPackets.length, 50)} packets
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-slate-400 border-b border-slate-700">
                    <tr>
                      <th className="py-4 px-3">Time</th>
                      <th className="py-4 px-3">Source IP</th>
                      <th className="py-4 px-3">Destination IP</th>
                      <th className="py-4 px-3">Protocol</th>
                      <th className="py-4 px-3">Source Port</th>
                      <th className="py-4 px-3">Destination Port</th>
                      <th className="py-4 px-3">Size</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sortedPackets.slice(0, 50).map((packet) => (
                      <tr
                        key={packet.id}
                        className="border-b border-slate-800 hover:bg-slate-800/50"
                      >
                        <td className="py-4 px-3 text-slate-400 whitespace-nowrap">
                          {formatTime(packet.timestamp)}
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          {packet.sourceIp}
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          {packet.destinationIp}
                        </td>
                        <td className="py-4 px-3">
                          <span className={`px-3 py-1 rounded-full text-xs ${getProtocolStyle(packet.protocol)}`}>
                            {packet.protocol}
                          </span>
                        </td>
                        <td className="py-4 px-3">
                          {packet.sourcePort ?? "-"}
                        </td>
                        <td className="py-4 px-3">
                          {packet.destinationPort ?? "-"}
                        </td>
                        <td className="py-4 px-3 whitespace-nowrap">
                          {packet.size} bytes
                        </td>
                      </tr>
                    ))}

                    {sortedPackets.length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-10 text-slate-500">
                          No packets received yet. Start the packet sniffer.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>

        ) : (

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-8">
            <h1 className="text-3xl font-bold">{activePage}</h1>
            <p className="text-slate-400 mt-3">
              This section is under development.
            </p>
          </section>

        )}

      </main>
    </div>
  );
}

export default App;
