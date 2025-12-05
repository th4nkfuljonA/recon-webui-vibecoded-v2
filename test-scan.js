// Test script to verify scanning functionality
const fetch = require('node-fetch');

async function testScan(mode) {
    console.log(`\n=== Testing ${mode.toUpperCase()} scan ===`);
    const startTime = Date.now();

    try {
        const response = await fetch('http://localhost:3000/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ target: '127.0.0.1', mode })
        });

        const data = await response.json();
        const duration = ((Date.now() - startTime) / 1000).toFixed(2);

        console.log(`✓ Scan completed in ${duration}s`);
        console.log(`  Target: ${data.target}`);
        console.log(`  Mode: ${data.mode}`);
        console.log(`  Total ports scanned: ${data.totalScanned}`);
        console.log(`  Open ports found: ${data.openPorts.length}`);

        if (data.openPorts.length > 0) {
            console.log(`  Open ports: ${data.openPorts.map(p => p.port).join(', ')}`);
        }

        return true;
    } catch (error) {
        console.error(`✗ Test failed:`, error.message);
        return false;
    }
}

async function runTests() {
    console.log('Starting scanner tests...\n');

    // Test common ports scan
    await testScan('common');

    // Uncomment to test full scan (takes several minutes)
    // await testScan('all');

    console.log('\n=== Tests Complete ===');
}

runTests();
