const { MeterProvider, PeriodicExportingMetricReader } = require('@opentelemetry/sdk-metrics');
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-http');
const { resourceFromAttributes } = require('@opentelemetry/resources');
const { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } = require('@opentelemetry/semantic-conventions');

// Create a demo service that emits OTEL metrics
class DemoMetricService {
  constructor() {
    const resource = resourceFromAttributes({
      [ATTR_SERVICE_NAME]: 'demo-service',
      [ATTR_SERVICE_VERSION]: '1.0.0',
    });

    const exporter = new OTLPMetricExporter({
      url: 'http://localhost:4318/v1/metrics',
    });

    const metricReader = new PeriodicExportingMetricReader({
      exporter: exporter,
      exportIntervalMillis: 3000, // Export every 3 seconds
    });

    const meterProvider = new MeterProvider({
      resource: resource,
      readers: [metricReader],
    });

    this.meter = meterProvider.getMeter('demo-meter', '1.0.0');
    
    // Create different types of metrics
    this.requestCounter = this.meter.createCounter('http.server.requests', {
      description: 'Total number of HTTP requests',
      unit: '1',
    });

    this.requestDuration = this.meter.createHistogram('http.server.request.duration', {
      description: 'Duration of HTTP requests',
      unit: 'ms',
    });

    this.activeConnections = this.meter.createUpDownCounter('http.server.active_connections', {
      description: 'Number of active connections',
      unit: '1',
    });

    this.cpuUsage = this.meter.createObservableGauge('system.cpu.usage', {
      description: 'CPU usage percentage',
      unit: '%',
    });

    this.cpuUsage.addCallback((observableResult) => {
      // Simulate CPU usage
      const usage = Math.random() * 100;
      observableResult.observe(usage, { cpu: 'cpu0' });
    });

    console.log('\n🚀 Demo Metric Service Started');
    console.log('📊 Emitting metrics to http://localhost:4318/v1/metrics');
    console.log('⏱️  Export interval: 3 seconds\n');
    
    this.startGeneratingMetrics();
  }

  startGeneratingMetrics() {
    // Simulate HTTP requests
    setInterval(() => {
      const methods = ['GET', 'POST', 'PUT', 'DELETE'];
      const statuses = [200, 201, 400, 404, 500];
      const routes = ['/api/users', '/api/products', '/api/orders', '/health'];
      
      const method = methods[Math.floor(Math.random() * methods.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const route = routes[Math.floor(Math.random() * routes.length)];
      const duration = Math.random() * 500 + 50; // 50-550ms
      
      this.requestCounter.add(1, {
        'http.method': method,
        'http.status_code': status,
        'http.route': route,
      });
      
      this.requestDuration.record(duration, {
        'http.method': method,
        'http.status_code': status,
        'http.route': route,
      });
      
      console.log(`📤 ${method} ${route} - ${status} (${duration.toFixed(2)}ms)`);
    }, 1000);

    // Simulate connection changes
    setInterval(() => {
      const change = Math.random() > 0.5 ? 1 : -1;
      this.activeConnections.add(change);
      console.log(`🔌 Active connections ${change > 0 ? '+' : ''}${change}`);
    }, 2000);
  }
}

if (require.main === module) {
  new DemoMetricService();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\n🛑 Shutting down demo service...');
    process.exit(0);
  });
}

module.exports = DemoMetricService;
