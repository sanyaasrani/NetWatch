import requests

API_URL = "http://localhost:5000/api/packets"

for port in range(8000, 8016):
    packet = {
        "sourceIp": "192.168.1.100",
        "destinationIp": "192.168.1.200",
        "protocol": "TCP",
        "sourcePort": 50000,
        "destinationPort": port,
        "size": 64
    }

    response = requests.post(API_URL, json=packet)
    print(f"Port {port}: {response.status_code}")

print("Test completed!")