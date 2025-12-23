#!/bin/bash

# Demo script showing filtering capabilities
# This script demonstrates different filter combinations

echo "======================================"
echo "OpenTelemetry Metrics Filtering Demo"
echo "======================================"
echo ""

# Clean up any existing receivers
lsof -ti:4318 | xargs -r kill 2>/dev/null
sleep 1

echo "Example 1: Show only HTTP request metrics (excludes active_connections)"
echo "Command: node receiver.js --metric 'http.server.request*'"
echo "Press Ctrl+C when ready to continue..."
echo ""

node receiver.js --metric "http.server.request*"
