

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const API_URL = "https://netwatch-backend.onrender.com";

function SecurityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch existing alerts from backend
    const fetchAlerts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/alerts`);

        if (!response.ok) {
          throw new Error("Failed to fetch security alerts");
        }

        const data = await response.json();
        setAlerts(data);
        setError("");
      } catch (err) {
        console.error("Alert fetch error:", err);
        setError("Unable to load security alerts.");
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();

    // Real-time connection
    const socket = io(API_URL);

    socket.on("newAlert", (newAlert) => {
      setAlerts((previous) => {
        // Prevent duplicate alerts
        if (previous.some((alert) => alert.id === newAlert.id)) {
          return previous;
        }

        return [newAlert, ...previous];
      });
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Severity styling
  const getSeverityStyle = (severity) => {
    switch (severity) {
      case "HIGH":
        return "bg-red-500/10 text-red-400 border border-red-500/20";

      case "MEDIUM":
        return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20";

      default:
        return "bg-green-500/10 text-green-400 border border-green-500/20";
    }
  };

  const highCount = alerts.filter(
    (alert) => alert.severity === "HIGH"
  ).length;

  const mediumCount = alerts.filter(
    (alert) => alert.severity === "MEDIUM"
  ).length;

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Security Alerts
        </h1>

        <p className="text-slate-400 mt-2">
          Monitor suspicious network activities
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400">Total Alerts</p>
          <h2 className="text-3xl font-bold mt-3">
            {alerts.length}
          </h2>
          <p className="text-xs text-teal-400 mt-2">
            Detected activities
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400">High Severity</p>
          <h2 className="text-3xl font-bold text-red-400 mt-3">
            {highCount}
          </h2>
          <p className="text-xs text-red-400 mt-2">
            Critical indicators
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <p className="text-slate-400">Medium Severity</p>
          <h2 className="text-3xl font-bold text-yellow-400 mt-3">
            {mediumCount}
          </h2>
          <p className="text-xs text-yellow-400 mt-2">
            Suspicious indicators
          </p>
        </div>

      </div>

      {/* Alerts List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            Detected Activities
          </h2>

          <span className="text-sm text-slate-400">
            {alerts.length} alerts
          </span>
        </div>

        {loading ? (
          <p className="text-slate-400 text-center py-10">
            Loading security alerts...
          </p>
        ) : error ? (
          <p className="text-red-400 text-center py-10">
            {error}
          </p>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🛡️</div>

            <p className="text-slate-300 font-medium">
              No suspicious activity detected
            </p>

            <p className="text-slate-500 text-sm mt-2">
              Security alerts will appear here when suspicious
              network activity is detected.
            </p>
          </div>
        ) : (
          <div className="space-y-4">

            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
              >
                <div className="flex flex-wrap justify-between items-center gap-3">

                  <div className="flex items-center gap-3">
                    <span className="text-xl">⚠️</span>

                    <h3 className="font-semibold text-white">
                      {alert.title}
                    </h3>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getSeverityStyle(alert.severity)}`}
                  >
                    {alert.severity}
                  </span>

                </div>

                <p className="text-slate-400 text-sm mt-4">
                  {alert.description}
                </p>

                <div className="flex flex-wrap gap-6 text-xs text-slate-500 mt-5">

                  <span>
                    Source IP: {alert.sourceIp || "-"}
                  </span>

                  <span>
                    {alert.timestamp
                      ? new Date(alert.timestamp).toLocaleString("en-IN")
                      : "-"}
                  </span>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

export default SecurityAlerts;
