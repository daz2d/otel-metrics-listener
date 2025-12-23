#!/bin/bash

# Comprehensive filter testing script
echo "🧪 Testing OTEL Metrics Receiver Filtering"
echo "=========================================="
echo ""

# Kill any existing receiver
lsof -ti:4318 | xargs kill 2>/dev/null
sleep 1

# Test 1: No filters (baseline)
echo "Test 1: No filters - should show ALL metrics"
echo "---"
node receiver.js &
REC_PID=$!
sleep 2
node demo-service.js &
DEMO_PID=$!
sleep 5
kill -15 $DEMO_PID 2>/dev/null
kill -15 $REC_PID 2>/dev/null
wait 2>/dev/null
sleep 2

# Test 2: Metric name filter
echo ""
echo "Test 2: --metric 'http.server.request*' - should show requests & duration, NOT active_connections"
echo "---"
node receiver.js --metric "http.server.request*" &
REC_PID=$!
sleep 2
node demo-service.js &
DEMO_PID=$!
sleep 5
kill -15 $DEMO_PID 2>/dev/null
kill -15 $REC_PID 2>/dev/null
wait 2>/dev/null
sleep 2

# Test 3: Exclude filter
echo ""
echo "Test 3: --exclude '*active*' - should NOT show active_connections"
echo "---"
node receiver.js --exclude "*active*" &
REC_PID=$!
sleep 2
node demo-service.js &
DEMO_PID=$!
sleep 5
kill -15 $DEMO_PID 2>/dev/null
kill -15 $REC_PID 2>/dev/null
wait 2>/dev/null

echo ""
echo "✅ Testing complete!"
echo "Check the output above to verify filters worked correctly"
