
function Devices({ devices }) {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Device Management</h1>
        <p className="text-slate-400 mt-2">
          Monitor registered network devices
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            Registered Devices
          </h2>
          <span className="text-teal-400">
            {devices.length} Devices
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-slate-400 border-b border-slate-700">
              <tr>
                <th className="p-4">Device Name</th>
                <th className="p-4">Device Type</th>
                <th className="p-4">IP Address</th>
                <th className="p-4">Status</th>
                <th className="p-4">Last Seen</th>
              </tr>
            </thead>

            <tbody>
              {devices.map((device) => (
                <tr key={device.deviceId}
                  className="border-b border-slate-800">
                  <td className="p-4">{device.deviceName}</td>
                  <td className="p-4">{device.deviceType}</td>
                  <td className="p-4">{device.ipAddress}</td>
                  <td className="p-4">
                    <span className="text-green-400">
                      ● {device.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {new Date(device.lastSeen).toLocaleString()}
                  </td>
                </tr>
              ))}

              {devices.length === 0 && (
                <tr>
                  <td colSpan="5"
                    className="text-center p-8 text-slate-500">
                    No devices registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Devices;
