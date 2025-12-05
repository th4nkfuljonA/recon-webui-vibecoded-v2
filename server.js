const express = require('express');
const net = require('net');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

// Common ports to scan
const TOP_PORTS = [
    21, 22, 23, 25, 53, 80, 110, 111, 135, 139, 143, 443, 445, 993, 995, 1723, 3306, 3389, 5900, 8080
];

// Common port to service mapping
const PORT_SERVICES = {
    20: 'FTP Data',
    21: 'FTP',
    22: 'SSH',
    23: 'Telnet',
    25: 'SMTP',
    53: 'DNS',
    80: 'HTTP',
    110: 'POP3',
    111: 'RPC',
    135: 'MS RPC',
    139: 'NetBIOS',
    143: 'IMAP',
    443: 'HTTPS',
    445: 'SMB',
    993: 'IMAPS',
    995: 'POP3S',
    1433: 'MS SQL',
    1723: 'PPTP',
    3306: 'MySQL',
    3389: 'RDP',
    5432: 'PostgreSQL',
    5900: 'VNC',
    8080: 'HTTP Proxy',
    8443: 'HTTPS Alt'
};

const checkPort = (host, port) => {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        let status = 'closed';
        let service = PORT_SERVICES[port] || 'Unknown';
        let banner = '';

        socket.setTimeout(3000); // 3s timeout for banner grabbing

        socket.on('connect', () => {
            status = 'open';

            // Try to grab banner for service detection
            socket.on('data', (data) => {
                banner = data.toString().trim().substring(0, 100); // Limit banner length
                socket.destroy();
            });

            // Send a generic probe to trigger a response
            try {
                socket.write('\r\n');
            } catch (err) {
                // Ignore write errors
            }

            // If no banner received within 1 second, close connection
            setTimeout(() => {
                if (socket.destroyed === false) {
                    socket.destroy();
                }
            }, 1000);
        });

        socket.on('timeout', () => {
            socket.destroy();
        });

        socket.on('error', (err) => {
            // Ignore errors, port is likely closed or filtered
            socket.destroy();
        });

        socket.on('close', () => {
            // Enhance service detection based on banner
            if (banner) {
                if (banner.toLowerCase().includes('ssh')) service = 'SSH';
                else if (banner.toLowerCase().includes('ftp')) service = 'FTP';
                else if (banner.toLowerCase().includes('http')) service = 'HTTP';
                else if (banner.toLowerCase().includes('smtp')) service = 'SMTP';
                else if (banner.toLowerCase().includes('mysql')) service = 'MySQL';
                else if (banner.toLowerCase().includes('postgresql')) service = 'PostgreSQL';
            }

            resolve({ port, status, service, banner: banner || null });
        });

        socket.connect(port, host);
    });
};

app.post('/api/scan', async (req, res) => {
    const { target, mode } = req.body;

    if (!target) {
        return res.status(400).json({ error: 'Target is required' });
    }

    console.log(`Starting scan for target: ${target}, mode: ${mode || 'common'}`);

    try {
        const results = [];
        let portsToScan = TOP_PORTS;

        // Determine which ports to scan based on mode
        if (mode === 'all') {
            // Scan all ports 1-65535
            portsToScan = Array.from({ length: 65535 }, (_, i) => i + 1);
        }

        // Scan ports in parallel chunks to be faster but not overwhelming
        const chunkSize = mode === 'all' ? 100 : 5;
        for (let i = 0; i < portsToScan.length; i += chunkSize) {
            const chunk = portsToScan.slice(i, i + chunkSize);
            const chunkResults = await Promise.all(chunk.map(port => checkPort(target, port)));
            results.push(...chunkResults);
        }

        const openPorts = results.filter(r => r.status === 'open');
        res.json({ target, openPorts, totalScanned: portsToScan.length, mode: mode || 'common' });
    } catch (error) {
        console.error('Scan error:', error);
        res.status(500).json({ error: 'Scan failed' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
