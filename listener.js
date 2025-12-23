const { MeterProvider, PeriodicExportingMetricReader } = require('@opentelemetry/sdk-metrics');
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

class OTelMetricsListener {
  constructor(options = {}) {
    this.endpoint = options.endpoint || 'http://localhost:4318/v1/metrics';
    this.exportInterval = options.exportInterval || 5000;
    this.enableLogging = options.enableLogging || false;
    this.logFile = options.logFile || 'metrics.log';
    this.displayColors = options.displayColors !== false;
    
    this.setupListener();
  }

  setupListener() {
    // Create custom exporter that intercepts metrics
    const originalExport = OTLPMetricExporter.prototype.export;
    const self = this;
    
    OTLPMetricExporter.prototype.export = function(metrics, resultCallback) {
      // Display metrics in real-time
      self.displayMetrics(metrics);
      
      // Optionally log metrics
      if (self.enableLogging) {
        self.logMetrics(metrics);
      }
      
      // Call original export
      originalExport.call(this, metrics, resultCallback);
    };

    // Setup OTLP exporter
    const exporter = new OTLPMetricExporter({
      url: this.endpoint,
      headers: {},
    });

    // Create metric reader
    const metricReader = new PeriodicExportingMetricReader({
      exporter: exporter,
      exportIntervalMillis: this.exportInterval,
    });

    // Create meter provider
    const meterProvider = new MeterProvider({
      readers: [metricReader],
    });

    console.log(chalk.green.bold('\n🎯 OpenTelemetry Metrics Listener Started'));
    console.log(chalk.cyan(`📡 Endpoint: ${this.endpoint}`));
    console.log(chalk.cyan(`⏱️  Export Interval: ${this.exportInterval}ms`));
    console.log(chalk.cyan(`📝 Logging: ${this.enableLogging ? 'Enabled (' + this.logFile + ')' : 'Disabled'}`));
    console.log(chalk.yellow('━'.repeat(80)));
    console.log(chalk.gray('Listening for metrics...\n'));
  }

  displayMetrics(metrics) {
    const timestamp = new Date().toISOString();
    
    console.log(chalk.blue.bold(`\n[$​{timestamp}] Metrics Received`));
    console.log(chalk.yellow('─'.repeat(80)));
    
    if (metrics.resourceMetrics) {
      metrics.resourceMetrics.forEach((resourceMetric) => {
        // Display resource attributes
        if (resourceMetric.resource && resourceMetric.resource.attributes) {
          console.log(chalk.magenta('📦 Resource:'));
          Object.entries(resourceMetric.resource.attributes).forEach(([key, value]) => {
            console.log(chalk.gray(`   ${key}: ${JSON.stringify(value)}`));
          });
        }

        // Display scope metrics
        if (resourceMetric.scopeMetrics) {
          resourceMetric.scopeMetrics.forEach((scopeMetric) => {
            console.log(chalk.cyan(`\n🔭 Scope: ${scopeMetric.scope?.name || 'unknown'}`));
            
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
  }

  displayMetric(metric) {
    const metricName = metric.descriptor?.name || 'unknown';
    const metricType = metric.descriptor?.type || 'unknown';
    const description = metric.descriptor?.description || '';
    const unit = metric.descriptor?.unit || '';
    
    console.log(chalk.green(`\n   📊 ${metricName}`));
    console.log(chalk.gray(`      Type: ${metricType}`));
    if (description) console.log(chalk.gray(`      Description: ${description}`));
    if (unit) console.log(chalk.gray(`      Unit: ${unit}`));
    
    // Display data points
    if (metric.dataPoints) {
      metric.dataPoints.forEach((dataPoint, idx) => {
        const value = dataPoint.value !== undefined ? dataPoint.value : 'N/A';
        const attributes = dataPoint.attributes || {};
        
        console.log(chalk.white(`      Point ${idx + 1}:`));
        console.log(chalk.yellow(`         Value: ${value}`));
        
        if (Object.keys(attributes).length > 0) {
          console.log(chalk.gray(`         Attributes:`));
          Object.entries(attributes).forEach(([key, val]) => {
            console.log(chalk.gray(`            ${key}: ${JSON.stringify(val)}`));
          });
        }
        
        if (dataPoint.startTime) {
          console.log(chalk.gray(`         Start: ${new Date(dataPoint.startTime).toISOString()}`));
        }
        if (dataPoint.endTime) {
          console.log(chalk.gray(`         End: ${new Date(dataPoint.endTime).toISOString()}`));
        }
      });
    }
  }

  logMetrics(metrics) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      metrics: metrics
    };
    
    const logLine = JSON.stringify(logEntry) + '\n';
    
    fs.appendFile(this.logFile, logLine, (err) => {
      if (err) {
        console.error(chalk.red('Error writing to log file:'), err);
      }
    });
  }

  stop() {
    console.log(chalk.red('\n🛑 Stopping metrics listener...'));
    process.exit(0);
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    switch(args[i]) {
      case '--endpoint':
      case '-e':
        options.endpoint = args[++i];
        break;
      case '--interval':
      case '-i':
        options.exportInterval = parseInt(args[++i]);
        break;
      case '--log':
      case '-l':
        options.enableLogging = true;
        if (args[i + 1] && !args[i + 1].startsWith('-')) {
          options.logFile = args[++i];
        }
        break;
      case '--help':
      case '-h':
        console.log(`
OpenTelemetry Metrics Listener

Usage: node listener.js [options]

Options:
  -e, --endpoint <url>     OTLP endpoint URL (default: http://localhost:4318/v1/metrics)
  -i, --interval <ms>      Export interval in milliseconds (default: 5000)
  -l, --log [file]         Enable logging to file (default: metrics.log)
  -h, --help               Show this help message

Examples:
  node listener.js
  node listener.js --endpoint http://localhost:4318/v1/metrics --interval 3000
  node listener.js --log
  node listener.js --log custom-metrics.log
        `);
        process.exit(0);
    }
  }
  
  const listener = new OTelMetricsListener(options);
  
  // Handle graceful shutdown
  process.on('SIGINT', () => listener.stop());
  process.on('SIGTERM', () => listener.stop());
}

module.exports = OTelMetricsListener;
