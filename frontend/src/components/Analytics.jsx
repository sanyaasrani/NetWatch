
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

const COLORS = ["#3b82f6", "#a855f7", "#eab308", "#14b8a6"];

function Analytics({ packets }) {
  // Protocol distribution
  const protocolCounts = packets.reduce((acc, packet) => {
    const protocol = packet.protocol || "OTHER";
    acc[protocol] = (acc[protocol] || 0) + 1;
    return acc;
  }, {});

  const protocolData = Object.entries(protocolCounts).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  // Traffic over time (minute-wise)
  const trafficMap = {};

  packets.forEach((packet) => {
    const date = new Date(packet.timestamp);

    if (Number.isNaN(date.getTime())) return;

    const time = date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    trafficMap[time] = (trafficMap[time] || 0) + 1;
  });

  const trafficData = Object.entries(trafficMap)
    .map(([time, count]) => ({ time, count }))
    .slice(-12);

  // Top source IPs
  const sourceCounts = packets.reduce((acc, packet) => {
    const ip = packet.sourceIp || "Unknown";
    acc[ip] = (acc[ip] || 0) + 1;
    return acc;
  }, {});

  const topSourceData = Object.entries(sourceCounts)
    .map(([ip, count]) => ({ ip, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Total transferred data
  const totalBytes = packets.reduce(
    (total, packet) => total + (Number(packet.size) || 0),
    0
  );

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} Bytes`;
    if (bytes < 1024 * 1024)
      return `${(bytes / 1024).toFixed(2)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const cardStyle =
    "bg-slate-900 border border-slate-800 rounded-xl p-5";

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Network Analytics
        </h1>
        <p className="text-slate-400 mt-2">
          Insights from captured network traffic
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <div className={cardStyle}>
          <p className="text-slate-400 text-sm">Total Packets</p>
          <h2 className="text-3xl font-bold mt-3">
            {packets.length}
          </h2>
          <p className="text-teal-400 text-xs mt-2">
            Captured packets
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-slate-400 text-sm">Total Data Transferred</p>
          <h2 className="text-3xl font-bold mt-3">
            {formatBytes(totalBytes)}
          </h2>
          <p className="text-teal-400 text-xs mt-2">
            Total captured packet size
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-slate-400 text-sm">Unique Source IPs</p>
          <h2 className="text-3xl font-bold mt-3">
            {Object.keys(sourceCounts).length}
          </h2>
          <p className="text-teal-400 text-xs mt-2">
            Observed source addresses
          </p>
        </div>

        <div className={cardStyle}>
          <p className="text-slate-400 text-sm">Protocols Detected</p>
          <h2 className="text-3xl font-bold mt-3">
            {protocolData.length}
          </h2>
          <p className="text-teal-400 text-xs mt-2">
            Observed protocol types
          </p>
        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Protocol Pie Chart */}
        <section className={cardStyle}>
          <h2 className="text-lg font-semibold mb-5">
            Protocol Distribution
          </h2>

          {protocolData.length === 0 ? (
            <p className="text-slate-500 text-center py-16">
              No packet data available
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={protocolData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  label
                >
                  {protocolData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Traffic Line Chart */}
        <section className={cardStyle}>
          <h2 className="text-lg font-semibold mb-5">
            Traffic Over Time
          </h2>

          {trafficData.length === 0 ? (
            <p className="text-slate-500 text-center py-16">
              No packet data available
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trafficData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Packets"
                  stroke="#14b8a6"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Top Source IPs */}
        <section className={cardStyle}>
          <h2 className="text-lg font-semibold mb-5">
            Top Source IP Addresses
          </h2>

          {topSourceData.length === 0 ? (
            <p className="text-slate-500 text-center py-16">
              No source IP data available
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topSourceData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                />
                <XAxis
                  dataKey="ip"
                  stroke="#94a3b8"
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                  }}
                />
                <Bar
                  dataKey="count"
                  name="Packets"
                  fill="#3b82f6"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        {/* Protocol Details */}
        <section className={cardStyle}>
          <h2 className="text-lg font-semibold mb-5">
            Protocol Statistics
          </h2>

          <div className="space-y-5">
            {protocolData.map((protocol, index) => {
              const percentage = packets.length
                ? (protocol.value / packets.length) * 100
                : 0;

              return (
                <div key={protocol.name}>
                  <div className="flex justify-between mb-2">
                    <span className="text-slate-300">
                      {protocol.name}
                    </span>
                    <span className="text-slate-400">
                      {protocol.value} packets ({percentage.toFixed(1)}%)
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {protocolData.length === 0 && (
              <p className="text-slate-500">
                No protocol statistics available.
              </p>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}

export default Analytics;
