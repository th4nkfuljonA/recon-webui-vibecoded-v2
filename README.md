# NET_SIGHT - AI Network Scanner

A premium, AI-assisted web interface for network port scanning with a cyberpunk aesthetic.

![NET_SIGHT Scanner](https://img.shields.io/badge/Status-Active-success)
![Node.js](https://img.shields.io/badge/Node.js-v14+-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Features

- **Dual Scan Modes**
  - **Common Ports**: Fast scan of top 20 most common ports
  - **All Ports**: Complete scan of all 65,535 ports
  
- **Premium UI/UX**
  - Cyberpunk-themed interface with glassmorphism
  - Animated background grid and scanning effects
  - Real-time terminal-style output
  - Smooth animations and transitions

- **Technical Features**
  - Custom TCP connect scan implementation (no external dependencies)
  - Asynchronous port scanning with chunked processing
  - RESTful API backend
  - Responsive design

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/ai-scanner.git
cd ai-scanner
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
node server.js
```

4. Open your browser to:
```
http://localhost:3000
```

## 📖 Usage

1. **Enter Target**: Input the IP address or hostname you want to scan (default: 127.0.0.1)
2. **Select Scan Mode**:
   - **Common Ports**: Scans 20 most common ports (fast, ~1 second)
   - **All Ports**: Scans all 65,535 ports (slow, several minutes)
3. **Initiate Scan**: Click the "INITIATE SCAN" button
4. **View Results**: Open ports will be displayed in styled cards

## 🛠️ Technology Stack

- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Styling**: Custom CSS with glassmorphism and animations
- **Fonts**: JetBrains Mono, Inter (Google Fonts)

## 📁 Project Structure

```
ai-scanner/
├── server.js           # Express server and scanning logic
├── public/
│   ├── index.html     # Main HTML structure
│   ├── style.css      # Cyberpunk-themed styles
│   └── script.js      # Frontend logic
├── package.json       # Dependencies
└── README.md          # This file
```

## ⚠️ Important Notes

- **Use Responsibly**: Only scan networks and systems you have permission to test
- **Lab Environments**: Designed for approved lab targets only
- **Performance**: Full port scans can take several minutes and may be resource-intensive

## 🎨 Design Philosophy

NET_SIGHT features a premium cyberpunk aesthetic with:
- Dark mode color scheme (#0a0a0a background)
- Cyan (#00f0ff) and purple (#b000ff) accent colors
- Animated grid background
- Glassmorphism effects
- Terminal-style output display

## 📝 API Endpoints

### POST `/api/scan`

Initiates a port scan on the target.

**Request Body:**
```json
{
  "target": "127.0.0.1",
  "mode": "common"  // or "all"
}
```

**Response:**
```json
{
  "target": "127.0.0.1",
  "mode": "common",
  "totalScanned": 20,
  "openPorts": [
    { "port": 80, "status": "open" },
    { "port": 443, "status": "open" }
  ]
}
```

## 🔧 Configuration

Common ports scanned (when using "common" mode):
```
21, 22, 23, 25, 53, 80, 110, 111, 135, 139, 143, 443, 445, 993, 995, 1723, 3306, 3389, 5900, 8080
```

## 📄 License

MIT License - feel free to use this project for educational purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## ⚡ Future Enhancements

- [ ] Service detection and banner grabbing
- [ ] Export scan results (JSON/CSV)
- [ ] Scan history
- [ ] Custom port range selection
- [ ] Multiple target support
- [ ] Real-time progress updates for full scans

---

**Note**: This tool is for educational and authorized testing purposes only. Always obtain proper authorization before scanning any network or system.
