const express = require('express');
const chalk = require('chalk');
const fs = require('fs');

class OTelMetricsReceiver {
  constructor(options = {}) {
    this.port = options.port || 4318;
    this.enableLogging = options.enableLogging || false;
    this.logFile = options.logFile || 'metrics.log';
    this.app = express();
    
    // Filtering options
    this.filters = {
      metricNames: options.metricNames || [], // Array of metric name patterns
      services: options.services || [], // Array of service names
      attributes: options.attributes || {}, // Key-value pairs to match
      excludeMetrics: options.excludeMetrics || [], // Metrics to exclude
    };
    
    this.setupServer();
  }

  setupServer() {
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // OTLP HTTP endpoint for metrics
    this.app.post('/v1/metrics', (req, res) => {
      this.handleMetrics(req.body);
      res.status(200).json({ status: 'ok' });
    });

    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.status(200).json({ status: 'healthy' });
    });

    this.app.listen(this.port, () => {
      console.log(chalk.green.bold('\n🎯 OpenTelemetry Metrics Receiver Started'));
      console.log(chalk.cyan(`📡 Listening on: http://localhost:${this.port}`));
      console.log(chalk.cyan(`📝 Logging: ${this.enableLogging ? 'Enabled (' + this.logFile + ')' : 'Disabled'}`));
      
      // Show filter summary
      const hasFilters = this.filters.metricNames.length > 0 || 
                        this.filters.services.length > 0 || 
                        Object.keys(this.filters.attributes).length > 0 ||
                        this.filters.excludeMetrics.length > 0;
      
      if (hasFilters) {
        console.log(chalk.cyan(`🔍 Filtering: Enabled`));
      }
      
      console.log(chalk.yellow('━'.repeat(80)));
      console.log(chalk.gray('Waiting for metrics...\n'));
    });
  }

  handleMetrics(data) {
    const timestamp = new Date().toISOString();
    
    // Apply filters first
    const filteredData = this.applyFilters(data);
    
    // Only display if there are metrics after filtering
    if (!filteredData || !filteredData.resourceMetrics || filteredData.resourceMetrics.length === 0) {
      return;
    }
    
    console.log(chalk.blue.bold(`\n[${timestamp}] ⚡ Metrics Received`));
    console.log(chalk.yellow('─'.repeat(80)));
    
    if (filteredData.resourceMetrics) {
      filteredData.resourceMetrics.forEach((resourceMetric) => {
        // Display resource attributes
        if (resourceMetric.resource && resourceMetric.resource.attributes) {
          console.log(chalk.magenta('📦 Resource Attributes:'));
          resourceMetric.resource.attributes.forEach(attr => {
            const key = attr.key;
            const value = attr.value?.stringValue || attr.value?.intValue || 
                         attr.value?.doubleValue || attr.value?.boolValue || 
                         JSON.stringify(attr.value);
            console.log(chalk.gray(`   ${key}: ${value}`));
          });
        }

        // Display scope metrics
        if (resourceMetric.scopeMetrics) {
          resourceMetric.scopeMetrics.forEach((scopeMetric) => {
            const scopeName = scopeMetric.scope?.name || 'unknown';
            const scopeVersion = scopeMetric.scope?.version || '';
            
            console.log(chalk.cyan(`\n🔭 Scope: ${scopeName}${scopeVersion ? ' v' + scopeVersion : ''}`));
            
            if (scopeMetric.metrics) {
              scopeMetric.metrics.forEach((metric) => {
                this.displayMetric(metric);
              });
            }
          });
        }
      });
    }
    
    console.log(chalk.yellow('─'.repeat(80)));

    // Log to file if enabled (log filtered data)
    if (this.enableLogging) {
      this.logMetrics({ timestamp, data: filteredData });
    }
  }

  applyFilters(data) {
    if (!data.resourceMetrics) return data;
    
    const filtered = {
      resourceMetrics: data.resourceMetrics.map(resourceMetric => {
        // Filter by service name
        if (this.filters.services.length > 0) {
          const serviceName = this.getResourceAttribute(resourceMetric, 'service.name');
          if (!serviceName || !this.filters.services.includes(serviceName)) {
            return null;
          }
        }
        
        // Filter scope metrics
        const filteredScopeMetrics = resourceMetric.scopeMetrics?.map(scopeMetric => {
          const filteredMetrics = scopeMetric.metrics?.filter(metric => {
            return this.shouldIncludeMetric(metric, resourceMetric);
          });
          
          if (!filteredMetrics || filteredMetrics.length === 0) {
            return null;
          }
          
          return {
            ...scopeMetric,
            metrics: filteredMetrics
          };
        }).filter(sm => sm !== null);
        
        if (!filteredScopeMetrics || filteredScopeMetrics.length === 0) {
          return null;
        }
        
        return {
          ...resourceMetric,
          scopeMetrics: filteredScopeMetrics
        };
      }).filter(rm => rm !== null)
    };
    
    return filtered;
  }

  shouldIncludeMetric(metric, resourceMetric) {
    const metricName = metric.name || '';
    
    // Check exclude patterns first
    if (this.filters.excludeMetrics.length > 0) {
      for (const pattern of this.filters.excludeMetrics) {
        if (this.matchesPattern(metricName, pattern)) {
          return false;
        }
      }
    }
    
    // Check include patterns
    if (this.filters.metricNames.length > 0) {
      let matches = false;
      for (const pattern of this.filters.metricNames) {
        if (this.matchesPattern(metricName, pattern)) {
          matches = true;
          break;
        }
      }
      if (!matches) return false;
    }
    
    // Check attribute filters
    if (Object.keys(this.filters.attributes).length > 0) {
      const dataKey = Object.keys(metric).find(key => 
        ['gauge', 'sum', 'histogram', 'exponentialHistogram', 'summary'].includes(key)
      );
      
      if (dataKey && metric[dataKey]?.dataPoints) {
        // Check if at least one data point matches all attribute filters
        const hasMatchingPoint = metric[dataKey].dataPoints.some(dataPoint => {
          return this.matchesAttributes(dataPoint.attributes || [], this.filters.attributes);
        });
        
        if (!hasMatchingPoint) return false;
      }
    }
    
    return true;
  }

  matchesPattern(text, pattern) {
    // Support wildcards: * for any characters
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    return regex.test(text);
  }

  matchesAttributes(attributes, filters) {
    for (const [filterKey, filterValue] of Object.entries(filters)) {
      const attr = attributes.find(a => a.key === filterKey);
      if (!attr) return false;
      
      const attrValue = attr.value?.stringValue || attr.value?.intValue || 
                       attr.value?.doubleValue || attr.value?.boolValue;
      
      if (attrValue != filterValue) return false;
    }
    return true;
  }

  getResourceAttribute(resourceMetric, key) {
    if (!resourceMetric.resource?.attributes) return null;
    
    const attr = resourceMetric.resource.attributes.find(a => a.key === key);
    if (!attr) return null;
    
    return attr.value?.stringValue || attr.value?.intValue || 
           attr.value?.doubleValue || attr.value?.boolValue;
  }

  displayMetric(metric) {
    const metricName = metric.name || 'unknown';
    const description = metric.description || '';
    const unit = metric.unit || '';
    
    console.log(chalk.green(`\n   📊 ${metricName}`));
    if (description) console.log(chalk.gray(`      Description: ${description}`));
    if (unit) console.log(chalk.gray(`      Unit: ${unit}`));
    
    // Handle different metric types
    const dataKey = Object.keys(metric).find(key => 
      ['gauge', 'sum', 'histogram', 'exponentialHistogram', 'summary'].includes(key)
    );
    
    if (dataKey && metric[dataKey]) {
      const metricData = metric[dataKey];
      console.log(chalk.white(`      Type: ${dataKey}`));
      
      if (metricData.dataPoints) {
        metricData.dataPoints.forEach((dataPoint, idx) => {
          console.log(chalk.white(`      Point ${idx + 1}:`));
          
          // Display value based on type
          if (dataPoint.asInt !== undefined) {
            console.log(chalk.yellow(`         Value: ${dataPoint.asInt}`));
          } else if (dataPoint.asDouble !== undefined) {
            console.log(chalk.yellow(`         Value: ${dataPoint.asDouble}`));
          }
          
          // Display attributes
          if (dataPoint.attributes && dataPoint.attributes.length > 0) {
            console.log(chalk.gray(`         Attributes:`));
            dataPoint.attributes.forEach(attr => {
              const key = attr.key;
              const value = attr.value?.stringValue || attr.value?.intValue || 
                           attr.value?.doubleValue || attr.value?.boolValue || 
                           JSON.stringify(attr.value);
              console.log(chalk.gray(`            ${key}: ${value}`));
            });
          }
          
          // Display timestamps
          if (dataPoint.timeUnixNano) {
            const time = new Date(Number(dataPoint.timeUnixNano) / 1000000).toISOString();
            console.log(chalk.gray(`         Time: ${time}`));
          }
          
          // Display histogram data if available
          if (dataPoint.bucketCounts) {
            console.log(chalk.gray(`         Bucket Counts: [${dataPoint.bucketCounts.join(', ')}]`));
          }
          if (dataPoint.explicitBounds) {
            console.log(chalk.gray(`         Bounds: [${dataPoint.explicitBounds.join(', ')}]`));
          }
          if (dataPoint.count !== undefined) {
            console.log(chalk.gray(`         Count: ${dataPoint.count}`));
          }
          if (dataPoint.sum !== undefined) {
            console.log(chalk.gray(`         Sum: ${dataPoint.sum}`));
          }
        });
      }
    }
  }

  logMetrics(entry) {
    const logLine = JSON.stringify(entry) + '\n';
    
    fs.appendFile(this.logFile, logLine, (err) => {
      if (err) {
        console.error(chalk.red('Error writing to log file:'), err);
      }
    });
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {
    metricNames: [],
    services: [],
    attributes: {},
    excludeMetrics: [],
  };
  
  for (let i = 0; i < args.length; i++) {
    switch(args[i]) {
      case '--port':
      case '-p':
        options.port = parseInt(args[++i]);
        break;
      case '--log':
      case '-l':
        options.enableLogging = true;
        if (args[i + 1] && !args[i + 1].startsWith('-')) {
          options.logFile = args[++i];
        }
        break;
      case '--metric':
      case '-m':
        options.metricNames.push(args[++i]);
        break;
      case '--service':
      case '-s':
        options.services.push(args[++i]);
        break;
      case '--exclude':
      case '-x':
        options.excludeMetrics.push(args[++i]);
        break;
      case '--attr':
      case '-a':
        const [key, value] = args[++i].split('=');
        if (key && value) {
          options.attributes[key] = value;
        }
        break;
      case '--help':
      case '-h':
        console.log(`
OpenTelemetry Metrics Receiver

Usage: node receiver.js [options]

Options:
  -p, --port <number>      Port to listen on (default: 4318)
  -l, --log [file]         Enable logging to file (default: metrics.log)
  
  Filtering:
  -m, --metric <pattern>   Filter by metric name (supports wildcards *, can be used multiple times)
  -s, --service <name>     Filter by service name (can be used multiple times)
  -x, --exclude <pattern>  Exclude metrics by pattern (supports wildcards *, can be used multiple times)
  -a, --attr <key=value>   Filter by attribute (can be used multiple times)
  
  -h, --help               Show this help message

Examples:
  node receiver.js
  node receiver.js --port 4318
  node receiver.js --log
  node receiver.js --log custom-metrics.log --port 8080
  
  # Filter examples
  node receiver.js --metric "http.*"                    # Only HTTP metrics
  node receiver.js --metric "http.*" --metric "cpu.*"   # HTTP and CPU metrics
  node receiver.js --exclude "system.*"                 # Exclude system metrics
  node receiver.js --service "demo-service"             # Only from demo-service
  node receiver.js --attr "http.method=GET"             # Only GET requests
  node receiver.js --attr "http.method=GET" --attr "http.status_code=200"  # Multiple attributes
  node receiver.js --metric "http.*" --exclude "*.duration"  # HTTP but not duration
        `);
        process.exit(0);
    }
  }
  
  // Show active filters
  const receiver = new OTelMetricsReceiver(options);
  
  if (options.metricNames.length > 0 || options.services.length > 0 || 
      Object.keys(options.attributes).length > 0 || options.excludeMetrics.length > 0) {
    console.log(chalk.magenta('🔍 Active Filters:'));
    if (options.metricNames.length > 0) {
      console.log(chalk.gray(`   Metrics: ${options.metricNames.join(', ')}`));
    }
    if (options.excludeMetrics.length > 0) {
      console.log(chalk.gray(`   Exclude: ${options.excludeMetrics.join(', ')}`));
    }
    if (options.services.length > 0) {
      console.log(chalk.gray(`   Services: ${options.services.join(', ')}`));
    }
    if (Object.keys(options.attributes).length > 0) {
      console.log(chalk.gray(`   Attributes: ${JSON.stringify(options.attributes)}`));
    }
    console.log('');
  }
}

module.exports = OTelMetricsReceiver;
