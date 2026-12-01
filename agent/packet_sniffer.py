

from scapy.all import sniff, IP, TCP, UDP, ICMP
from datetime import datetime
import requests

# Our Wi-Fi interface
INTERFACE = "Wi-Fi"

# NetWatch backend API
API_URL = "http://127.0.0.1:5000/api/packets"


def process_packet(packet):

    # Only process packets containing an IP layer
    if IP in packet:

        source_ip = packet[IP].src
        destination_ip = packet[IP].dst
        packet_size = len(packet)

        protocol = "OTHER"
        source_port = None
        destination_port = None

        # Identify TCP packets
        if TCP in packet:
            protocol = "TCP"
            source_port = packet[TCP].sport
            destination_port = packet[TCP].dport

        # Identify UDP packets
        elif UDP in packet:
            protocol = "UDP"
            source_port = packet[UDP].sport
            destination_port = packet[UDP].dport

        # Identify ICMP packets
        elif ICMP in packet:
            protocol = "ICMP"

        timestamp = datetime.now().isoformat()

        # Prepare packet metadata
        packet_data = {
            "sourceIp": source_ip,
            "destinationIp": destination_ip,
            "protocol": protocol,
            "sourcePort": source_port,
            "destinationPort": destination_port,
            "size": packet_size,
            "timestamp": timestamp
        }

        print("\n========== NETWATCH PACKET ==========")
        print("Time:", timestamp)
        print("Source IP:", source_ip)
        print("Destination IP:", destination_ip)
        print("Protocol:", protocol)
        print("Source Port:", source_port)
        print("Destination Port:", destination_port)
        print("Packet Size:", packet_size, "bytes")

        # Send packet metadata to Node.js backend
        try:
            response = requests.post(
                API_URL,
                json=packet_data,
                timeout=2
            )

            if response.status_code == 201:
                print("Backend Status: Packet sent successfully")
            else:
                print("Backend Error:", response.status_code, response.text)

        except requests.RequestException as error:
            print("Backend Connection Failed:", error)

        print("=====================================")


print("====================================")
print("       NETWATCH PACKET SNIFFER       ")
print("====================================")
print("Interface:", INTERFACE)
print("Backend:", API_URL)
print("Starting live packet capture...")
print("Press CTRL + C to stop.\n")

# Capture packets continuously
sniff(
    iface=INTERFACE,
    prn=process_packet,
    store=False
)
