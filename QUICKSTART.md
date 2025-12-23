# Quick Start Guide

Get started with OpenTelemetry Metrics Listener in 5 minutes.

## Installation

```bash
npm install
```

## Basic Usage

### 1. Start the Receiver
```bash
npm start
# or
node receiver.js
```

You'll see:
```
🎯 OpenTelemetry Metrics Receiver Started
📡 Listening on: http://localhost:4318
📝 Logging: Disabled
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Waiting for metrics...
```

### 2. Try the Demo
In a new terminal:
```bash
node examples/demo-service.js
```

Watch real-time metrics appear in the receiver!

## Common Scenarios

### Filter HTTP Metrics Only
```bash
node receiver.js --metric "http.*"
```

### Log to File
```bash
node receiver.js --log metrics.log
```

### Filter by Service
```bash
node receiver.js --service "demo-service"
```

### View Only Errors
```bash
node receiver.js --attr "http.status_code=500"
```

## Next Steps

- Read [README.md](README.md) for detailed usage
- Check [docs/FILTERING.md](docs/FILTERING.md) for advanced filtering
- Explore [examples/](examples/) for more demos
- Configure your app to send metrics to `http://localhost:4318/v1/metrics`

## Troubleshooting

**No metrics showing?**
- Ensure your service is sending to `http://localhost:4318/v1/metrics`
- Check the service is using OTLP HTTP exporter
- Try the demo service first to verify setup

**Port already in use?**
```bash
node receiver.js --port 8080
```

## Integration with Your App

### Node.js
```javascript
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');

const exporter = new OTLPMetricExporter({
  url: 'http://localhost:4318/v1/metrics',
});
```

### Environment Variable
```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
```

That's it! You're ready to monitor your metrics. 🎉
