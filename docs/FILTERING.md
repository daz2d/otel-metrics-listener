# Filtering Quick Reference

## Overview
The receiver supports filtering metrics by:
- **Metric name patterns** (with wildcards)
- **Service names** 
- **Attribute key-value pairs**
- **Exclusion patterns**

## Filter Options

| Option | Short | Description | Example |
|--------|-------|-------------|---------|
| `--metric` | `-m` | Include metrics matching pattern | `--metric "http.*"` |
| `--exclude` | `-x` | Exclude metrics matching pattern | `--exclude "system.*"` |
| `--service` | `-s` | Filter by service name | `--service "api-server"` |
| `--attr` | `-a` | Filter by attribute | `--attr "http.method=GET"` |

## Pattern Matching

Patterns support wildcards:
- `*` matches any characters
- Patterns are matched against the full metric name

Examples:
- `http.*` matches `http.requests`, `http.server.duration`, etc.
- `*.duration` matches any metric ending with `.duration`
- `*connection*` matches any metric containing `connection`

## Common Use Cases

### Development & Debugging
```bash
# Focus on HTTP metrics only
node receiver.js --metric "http.*"

# Exclude noisy system metrics
node receiver.js --exclude "system.*" --exclude "process.*"

# Only errors (status 500)
node receiver.js --attr "http.status_code=500"
```

### Performance Monitoring
```bash
# Only duration/latency metrics
node receiver.js --metric "*.duration" --metric "*.latency"

# GET requests only
node receiver.js --attr "http.method=GET"
```

### Service-Specific
```bash
# One service
node receiver.js --service "user-service"

# Multiple services
node receiver.js --service "api-gateway" --service "auth-service"
```

### Complex Scenarios
```bash
# HTTP errors from production
node receiver.js \
  --service "prod-api" \
  --metric "http.*" \
  --attr "http.status_code=500"

# All metrics except connections and CPU
node receiver.js \
  --exclude "*connection*" \
  --exclude "system.cpu.*"
```

## Filter Behavior

- **Multiple include filters (`--metric`)**: Metrics match ANY pattern (OR logic)
- **Exclude filters (`--exclude`)**: Applied after include filters, removes matching metrics
- **Service filters**: Must match exactly (can specify multiple services)
- **Attribute filters**: ALL attributes must match (AND logic)
- **No filters**: Show all metrics (default behavior)

## Tips

1. Start broad, then narrow down:
   ```bash
   # Start with all metrics
   node receiver.js
   
   # Too noisy? Filter to HTTP only
   node receiver.js --metric "http.*"
   
   # Still too much? Exclude active connections
   node receiver.js --metric "http.*" --exclude "*active*"
   ```

2. Use logging with filters:
   ```bash
   # Capture only important metrics to file
   node receiver.js --metric "error.*" --log errors.log
   ```

3. Test filters with demo service:
   ```bash
   # Terminal 1: Start receiver with filters
   node receiver.js --metric "http.server.request*"
   
   # Terminal 2: Run demo service
   node demo-service.js
   ```
