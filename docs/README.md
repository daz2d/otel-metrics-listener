# Documentation Index

Welcome to the OpenTelemetry Metrics Listener documentation!

## Getting Started

- **[Quick Start Guide](../QUICKSTART.md)** - Get up and running in 5 minutes
- **[Main README](../README.md)** - Complete feature overview and usage

## Core Concepts

### Receiver vs Listener

**Receiver (Recommended)**
- Acts as an OTLP endpoint
- Your services send metrics directly to it
- Simpler setup, better performance
- Use: `node receiver.js`

**Listener (Proxy Mode)**
- Sits between your service and existing collector
- Intercepts and displays metrics in transit
- Use: `node listener.js`

## Detailed Guides

- **[Filtering Guide](FILTERING.md)** - Advanced filtering techniques
  - Pattern matching with wildcards
  - Service and attribute filtering
  - Exclusion patterns
  - Real-world examples

## Examples

See the [examples/](../examples/) directory for:
- `demo-service.js` - Full-featured demo metric emitter
- `demo-filtering.sh` - Shell script with filtering examples
- `test-filters.sh` - Filter testing script

## API Reference

### Receiver Options

```bash
node receiver.js [options]

Options:
  -p, --port <number>      Port to listen on (default: 4318)
  -l, --log [file]         Enable logging to file (default: metrics.log)
  -m, --metric <pattern>   Filter by metric name (can be used multiple times)
  -s, --service <name>     Filter by service name (can be used multiple times)
  -x, --exclude <pattern>  Exclude metrics by pattern (can be used multiple times)
  -a, --attr <key=value>   Filter by attribute (can be used multiple times)
  -h, --help               Show help message
```

### Listener Options

```bash
node listener.js [options]

Options:
  -e, --endpoint <url>     OTLP endpoint URL (default: http://localhost:4318/v1/metrics)
  -i, --interval <ms>      Export interval in milliseconds (default: 5000)
  -l, --log [file]         Enable logging to file (default: metrics.log)
  -h, --help               Show help message
```

## Integration Examples

### Node.js
```javascript
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');

const exporter = new OTLPMetricExporter({
  url: 'http://localhost:4318/v1/metrics',
});
```

### Go
```go
import "go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"

exporter, _ := otlpmetrichttp.New(
    context.Background(),
    otlpmetrichttp.WithEndpoint("localhost:4318"),
    otlpmetrichttp.WithInsecure(),
)
```

### Python
```python
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter

exporter = OTLPMetricExporter(
    endpoint="http://localhost:4318/v1/metrics"
)
```

### Environment Variables
```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT=http://localhost:4318/v1/metrics
```

## Troubleshooting

### Common Issues

**Metrics not appearing**
1. Verify endpoint: `http://localhost:4318/v1/metrics`
2. Check service is using OTLP HTTP (not gRPC)
3. Test with demo service first
4. Check for firewall/network issues

**Port conflicts**
```bash
node receiver.js --port 8080
```

**Too many metrics**
Use filtering:
```bash
node receiver.js --metric "http.*" --exclude "*active*"
```

**No colored output**
Some terminals don't support colors - output will still work, just without colors.

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for contribution guidelines.

## Changelog

See [CHANGELOG.md](../CHANGELOG.md) for version history.

## License

MIT License - See [LICENSE](../LICENSE)
