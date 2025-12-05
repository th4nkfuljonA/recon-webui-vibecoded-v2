const targetInput = document.getElementById('target');
const scanBtn = document.getElementById('scan-btn');
const loader = document.getElementById('loader');
const output = document.getElementById('output');

// Add log entry to terminal
function addLog(message, type = 'info') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    output.appendChild(entry);
    output.scrollTop = output.scrollHeight;
}

// Clear output
function clearOutput() {
    output.innerHTML = '';
}

// Create port card
function createPortCard(portInfo) {
    const card = document.createElement('div');
    card.className = 'port-card';

    let bannerHtml = '';
    if (portInfo.banner) {
        bannerHtml = `<div class="port-banner" title="${portInfo.banner}">${portInfo.banner}</div>`;
    }

    card.innerHTML = `
        <div>
            <div class="port-number">PORT ${portInfo.port}</div>
            <div class="port-service">${portInfo.service || 'Unknown'}</div>
            ${bannerHtml}
        </div>
        <div class="port-status">● OPEN</div>
    `;
    return card;
}

// Perform scan
async function performScan() {
    console.log('performScan called');
    const target = targetInput.value.trim();
    const mode = document.querySelector('input[name="scanMode"]:checked').value;
    console.log('Target:', target, 'Mode:', mode);

    if (!target) {
        addLog('ERROR: Target cannot be empty', 'error');
        return;
    }

    // Disable button and show loader
    scanBtn.disabled = true;
    loader.classList.remove('hidden');
    clearOutput();

    addLog(`[INIT] Initializing scan for target: ${target}`, 'info');

    if (mode === 'all') {
        addLog('[SCAN] Full port scan initiated (1-65535). This may take several minutes...', 'warning');
    } else {
        addLog('[SCAN] Scanning top 20 common ports with service detection...', 'info');
    }

    try {
        console.log('Sending fetch request...');
        const response = await fetch('/api/scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ target, mode })
        });

        console.log('Response received:', response.status);

        if (!response.ok) {
            throw new Error('Scan request failed');
        }

        const data = await response.json();
        console.log('Data received:', data);

        addLog(`[COMPLETE] Scan finished. Scanned ${data.totalScanned} ports.`, 'success');
        addLog('', 'system');

        if (data.openPorts.length === 0) {
            addLog('No open ports detected.', 'warning');
        } else {
            addLog(`Found ${data.openPorts.length} open port(s):`, 'success');
            addLog('', 'system');

            data.openPorts.forEach(portInfo => {
                output.appendChild(createPortCard(portInfo));
            });
        }

    } catch (error) {
        console.error('Scan error:', error);
        addLog(`[ERROR] Scan failed: ${error.message}`, 'error');
    } finally {
        scanBtn.disabled = false;
        loader.classList.add('hidden');
    }
}

// Event listeners
scanBtn.addEventListener('click', performScan);

targetInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        performScan();
    }
});

// Initial message
addLog('[READY] System initialized. Enter target and click INITIATE SCAN.', 'system');
