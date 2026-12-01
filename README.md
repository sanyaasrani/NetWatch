\# NetWatch – Real-Time Network Traffic Analyzer \& Intrusion Detection System



NetWatch is a real-time network monitoring and intrusion detection system designed to capture network packets, analyze traffic, monitor connected devices, and identify potentially suspicious network activities.



\## Features



\- \*\*Real-Time Packet Capture:\*\* Captures network packets using Python and Scapy.

\- \*\*Live Traffic Monitoring:\*\* Displays source IP, destination IP, protocol, ports, packet size, and timestamp.

\- \*\*Device Management:\*\* Registers and monitors connected network devices.

\- \*\*Security Alerts:\*\* Detects suspicious activities such as possible port scans and unusually high traffic rates.

\- \*\*Network Analytics:\*\* Displays protocol distribution, traffic statistics, and source IP analysis.

\- \*\*Real-Time Updates:\*\* Uses Socket.IO to send live packet and alert updates.

\- \*\*Database Integration:\*\* Uses MongoDB to store packets, devices, and security alerts.



\## Tech Stack



| Component | Technology |

|---|---|

| Frontend | React.js, Tailwind CSS |

| Backend | Node.js, Express.js |

| Real-Time Communication | Socket.IO |

| Packet Capture | Python, Scapy |

| Database | MongoDB, Mongoose |

| Network Capture Support | Npcap |



\## Project Structure



```text

NetWatch/

├── agent/

│   └── packet\_sniffer.py

├── backend/

│   ├── config/

│   │   └── db.js

│   ├── models/

│   │   ├── Alert.js

│   │   ├── Device.js

│   │   └── Packet.js

│   ├── server.js

│   └── package.json

├── frontend/

│   ├── src/

│   │   ├── components/

│   │   ├── App.jsx

│   │   └── main.jsx

│   └── package.json

├── test\_alert.py

└── README.md

```



\## Getting Started



\### 1. Clone the Repository



```bash

git clone https://github.com/sanyaasrani/NetWatch.git

cd NetWatch

```



\### 2. Backend Setup



```bash

cd backend

npm install

```



Create a `.env` file inside the backend folder:



```env

PORT=5000

MONGODB\_URI=your\_mongodb\_connection\_string

```



Start the backend:



```bash

node server.js

```



\### 3. Frontend Setup



Open a new terminal:



```bash

cd frontend

npm install

npm run dev

```



Open the frontend URL shown in the terminal, usually:



```text

http://localhost:5173

```



\### 4. Packet Capture Agent Setup



Install Python dependencies:



```bash

py -m pip install scapy requests

```



Install Npcap on Windows and run the terminal as Administrator if required.



From the project root, run:



```bash

py agent/packet\_sniffer.py

```



\## Security Detection



NetWatch currently includes heuristic-based detection for:



\- Possible Port Scanning

\- Unusually High Network Traffic



These alerts are indicators of potentially suspicious behavior and should be investigated further.



\## Future Improvements



\- Advanced anomaly detection using machine learning.

\- Android endpoint traffic monitoring.

\- More detailed protocol analysis.

\- Improved device-level monitoring.

\- Advanced security reporting and visualization.



\## Disclaimer



NetWatch is intended for educational purposes and authorized network monitoring only. Packet visibility depends on the network interface and monitoring permissions. Monitor only networks and devices for which you have authorization.



