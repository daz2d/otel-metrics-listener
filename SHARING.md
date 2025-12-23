# Sharing This Tool with Coworkers

This guide helps you share the OpenTelemetry Metrics Listener with your team.

## What This Tool Does

The OTEL Metrics Listener is a development tool that lets you see OpenTelemetry metrics in real-time as they're being sent from your applications. Think of it as a "tail -f" for OTEL metrics.

### Key Benefits
- 🔍 **Debug metrics** - See exactly what your app is sending
- 🎯 **Filter noise** - Show only the metrics you care about
- 📊 **Understand data** - View all attributes and values clearly
- 💾 **Log for analysis** - Save metrics to file for later review

## Quick Start for Team Members

### 1. Get the Code
```bash
# Clone or download this directory
cd otel-metrics-listener
npm install
```

### 2. Try It Out
```bash
# Terminal 1: Start the listener
npm start

# Terminal 2: Run the demo
node examples/demo-service.js
```

### 3. Use with Your App
Point your app's OTEL exporter to: `http://localhost:4318/v1/metrics`

## Common Use Cases

### During Development
```bash
# See all metrics from your local service
npm start
```

### Debugging Issues
```bash
# Only show HTTP errors
node receiver.js --attr "http.status_code=500"
```

### Performance Testing
```bash
# Track request durations, save to file
node receiver.js --metric "*.duration" --log performance.log
```

### Service Integration
```bash
# Filter by specific service
node receiver.js --service "user-api"
```

## Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - 5-minute getting started guide
- **[README.md](README.md)** - Full feature documentation
- **[docs/FILTERING.md](docs/FILTERING.md)** - Advanced filtering examples
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - How to contribute improvements

## Team Tips

### Share Common Filters
Create shell scripts for your team's common scenarios:

```bash
#!/bin/bash
# watch-errors.sh - Monitor production errors
node receiver.js \
  --service "prod-api" \
  --metric "http.*" \
  --attr "http.status_code=500" \
  --log errors.log
```

### Integration Examples
The tool works with any OTEL-compatible application:
- Node.js, Go, Python, Java, .NET
- Just point the exporter to `http://localhost:4318/v1/metrics`

### Best Practices
1. **Use filtering** - Don't overwhelm yourself with all metrics
2. **Save logs** - Use `--log` for later analysis
3. **Run demo first** - Verify setup before connecting real apps
4. **Check port availability** - Use `--port` if 4318 is in use

## Support

Questions? Check:
1. [docs/README.md](docs/README.md) - Full documentation index
2. Examples in `examples/` directory
3. Ask team members who've used it

## Requirements

- Node.js 14 or higher
- npm (comes with Node.js)

## License

MIT License - Free to use and modify for your projects.

---

**Happy Monitoring! 📊**
