# OpenTelemetry Metrics Listener

A real-time OpenTelemetry metrics listener that displays OTEL metrics as they come in with optional logging capabilities.

> **Quick Start**: See [QUICKSTART.md](QUICKSTART.md) to get running in 5 minutes!

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org)

## Features

✅ Real-time metric display with color-coded output  
✅ Support for OTLP HTTP protocol  
✅ Optional logging to file  
✅ Configurable endpoints and intervals  
✅ Displays resource attributes, metric values, and labels  
✅ Handles multiple metric types (gauge, sum, histogram, etc.)  
✅ **Powerful filtering** - Filter by metric names, service names, attributes, or exclude patterns  

## Installation

```bash
npm install
```

## Quick Example

```bash
# Terminal 1: Start the receiver
npm start

# Terminal 2: Run demo service
node examples/demo-service.js
```

Watch metrics appear in real-time! 🎉

## Usage

### Option 1: Receiver (Recommended)

Use the receiver to act as an OTLP endpoint that your service sends metrics to:

```bash
# Basic usage
node receiver.js

# With custom port
node receiver.js --port 4318

# With logging enabled
node receiver.js --log

# With custom log file
node receiver.js --log my-metrics.log --port 8080

# With filtering - only HTTP metrics
node receiver.js --metric "http.*"

# Exclude system metrics
node receiver.js --exclude "system.*"

# Filter by service name
node receiver.js --service "demo-service"

# Filter by attributes (only GET requests)
node receiver.js --attr "http.method=GET"

# Combine filters
node receiver.js --metric "http.*" --exclude "*active*" --attr "http.status_code=200"
```

Configure your OTEL service to send metrics to `http://localhost:4318/v1/metrics`

### Option 2: Listener (Proxy mode)

Use if you want to intercept metrics between your service and an existing collector:

```bash
# Basic usage
node listener.js

# With custom endpoint
node listener.js --endpoint http://localhost:4318/v1/metrics

# With custom interval
node listener.js --interval 3000

# With logging
node listener.js --log

# Combined
node listener.js --endpoint http://collector:4318/v1/metrics --log metrics.log
```

## Configuring Your OTEL Service

Point your service's OTLP exporter to this listener:

### Node.js Example
```javascript
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');

const exporter = new OTLPMetricExporter({
  url: 'http://localhost:4318/v1/metrics',
});
```

### Environment Variables
```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics
```

### Go Example
```go
import "go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"

exporter, _ := otlpmetrichttp.New(
    context.Background(),
    otlpmetrichttp.WithEndpoint("localhost:4318"),
    otlpmetrichttp.WithInsecure(),
)
```

## Output Example

```
🎯 OpenTelemetry Metrics Receiver Started
📡 Listening on: http://localhost:4318
📝 Logging: Enabled (metrics.log)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Waiting for metrics...

[2025-12-22T23:12:00.000Z] ⚡ Metrics Received
────────────────────────────────────────────────────────────────────────────────
📦 Resource Attributes:
   service.name: my-service
   service.version: 1.0.0

🔭 Scope: my-meter v1.0.0

   📊 http.server.request.duration
      Description: Duration of HTTP requests
      Unit: ms
      Type: histogram
      Point 1:
         Count: 145
         Sum: 23450.5
         Attributes:
            http.method: GET
            http.status_code: 200
         Time: 2025-12-22T23:12:00.000Z
```

## Command Line Options

### Receiver
- `-p, --port <number>`: Port to listen on (default: 4318)
- `-l, --log [file]`: Enable logging to file (default: metrics.log)
- `-m, --metric <pattern>`: Filter by metric name (supports wildcards *, can be used multiple times)
- `-s, --service <name>`: Filter by service name (can be used multiple times)
- `-x, --exclude <pattern>`: Exclude metrics by pattern (supports wildcards *, can be used multiple times)
- `-a, --attr <key=value>`: Filter by attribute (can be used multiple times)
- `-h, --help`: Show help message

### Listener
- `-e, --endpoint <url>`: OTLP endpoint URL (default: http://localhost:4318/v1/metrics)
- `-i, --interval <ms>`: Export interval in milliseconds (default: 5000)
- `-l, --log [file]`: Enable logging to file (default: metrics.log)
- `-h, --help`: Show help message

## Log Format

When logging is enabled, metrics are saved in JSON format:

```json
{"timestamp":"2025-12-22T23:12:00.000Z","data":{...}}
```

## Filtering Examples

The receiver supports powerful filtering to focus on specific metrics:

### Filter by Metric Name Pattern
```bash
# Only HTTP metrics
node receiver.js --metric "http.*"

# Only request and response metrics
node receiver.js --metric "http.server.request*" --metric "http.server.response*"
```

### Exclude Metrics
```bash
# Exclude all system metrics
node receiver.js --exclude "system.*"

# Exclude connection-related metrics  
node receiver.js --exclude "*connection*"

# Show HTTP metrics but exclude duration
node receiver.js --metric "http.*" --exclude "*.duration"
```

### Filter by Service
```bash
# Only metrics from specific service
node receiver.js --service "demo-service"

# Multiple services
node receiver.js --service "api-gateway" --service "auth-service"
```

### Filter by Attributes
```bash
# Only GET requests
node receiver.js --attr "http.method=GET"

# Only successful requests (200 status)
node receiver.js --attr "http.status_code=200"

# Combine multiple attributes
node receiver.js --attr "http.method=GET" --attr "http.status_code=200"
```

### Complex Filters
```bash
# HTTP metrics, exclude active connections, only GET requests with 200 status
node receiver.js \
  --metric "http.*" \
  --exclude "*active*" \
  --attr "http.method=GET" \
  --attr "http.status_code=200"

# Only errors from production service
node receiver.js \
  --service "prod-api" \
  --metric "http.server.*" \
  --attr "http.status_code=500"
```

**Wildcard Support:**
- `*` matches any characters
- Examples: `http.*`, `*.duration`, `*connection*`


## Project Structure

```
otel-metrics-listener/
├── receiver.js              # OTLP endpoint receiver (recommended)
├── listener.js              # Proxy mode listener
├── examples/                # Example applications
│   ├── demo-service.js      # Demo metric emitter
│   ├── demo-filtering.sh    # Filtering examples
│   └── test-filters.sh      # Filter testing script
├── docs/                    # Documentation
│   ├── README.md            # Documentation index
│   └── FILTERING.md         # Detailed filtering guide
├── QUICKSTART.md            # Quick start guide
├── CONTRIBUTING.md          # Contribution guidelines
├── CHANGELOG.md             # Version history
└── package.json
```

## Development

### Running Tests
```bash
# Start receiver in one terminal
npm start

# Run demo service in another terminal
node examples/demo-service.js
```

### Project Structure
```
otel-metrics-listener/
├── receiver.js              # OTLP endpoint receiver (recommended)
├── listener.js              # Proxy mode listener
├── examples/                # Example applications
│   ├── demo-service.js      # Demo metric emitter
│   ├── demo-filtering.sh    # Filtering examples
│   └── test-filters.sh      # Filter testing script
├── docs/                    # Documentation
│   ├── README.md            # Documentation index
│   └── FILTERING.md         # Detailed filtering guide
├── QUICKSTART.md            # Quick start guide
├── CONTRIBUTING.md          # Contribution guidelines
├── CHANGELOG.md             # Version history
└── package.json
```

### Examples
Check the `examples/` directory for:
- Demo service that emits various metrics
- Shell scripts demonstrating filtering
- Testing scripts for development

## Documentation

- 📖 [Quick Start Guide](QUICKSTART.md)
- 📚 [Full Documentation](docs/README.md)
- 🔍 [Filtering Guide](docs/FILTERING.md)
- 🤝 [Contributing](CONTRIBUTING.md)
- 📝 [Changelog](CHANGELOG.md)

## Requirements

- Node.js 14+
- npm or yarn

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

MIT License - see [LICENSE](LICENSE) for details
