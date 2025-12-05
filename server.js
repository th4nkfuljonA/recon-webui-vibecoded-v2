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

const checkPort = (host, port) => {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        let status = 'closed';

        socket.setTimeout(2000); // 2s timeout

        socket.on('connect', () => {
            status = 'open';
            socket.destroy();
        });

        socket.on('timeout', () => {
            socket.destroy();
        });

        socket.on('error', (err) => {
            // Ignore errors, port is likely closed or filtered
            socket.destroy();
        });

        socket.on('close', () => {
            resolve({ port, status });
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
