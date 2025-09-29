#!/bin/bash

# WatchMaker Launcher Script

echo "🕐 Starting WatchMaker..."
echo "================================"
echo ""

# Check if Python 3 is installed
if command -v python3 &> /dev/null; then
    echo "✓ Python 3 found"
    echo ""
    echo "Starting web server on port 8000..."
    echo "--------------------------------"
    echo ""
    echo "📌 Open your browser to:"
    echo ""
    echo "   http://localhost:8000"
    echo ""
    echo "--------------------------------"
    echo "Press Ctrl+C to stop the server"
    echo ""

    # Start the server
    python3 -m http.server 8000

elif command -v python &> /dev/null; then
    # Try Python 2 as fallback
    echo "✓ Python 2 found (using SimpleHTTPServer)"
    echo ""
    echo "Starting web server on port 8000..."
    echo "--------------------------------"
    echo ""
    echo "📌 Open your browser to:"
    echo ""
    echo "   http://localhost:8000"
    echo ""
    echo "--------------------------------"
    echo "Press Ctrl+C to stop the server"
    echo ""

    python -m SimpleHTTPServer 8000

else
    echo "❌ Python not found!"
    echo ""
    echo "Please install Python 3:"
    echo "  Ubuntu/Debian: sudo apt-get install python3"
    echo "  MacOS: brew install python3"
    echo "  Windows: Download from python.org"
    exit 1
fi