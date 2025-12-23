# Contributing to OpenTelemetry Metrics Listener

Thank you for your interest in contributing! This guide will help you get started.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/otel-metrics-listener.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature`

## Development

### Running the Receiver
```bash
npm start
# or
node receiver.js
```

### Running the Demo Service
```bash
node examples/demo-service.js
```

### Testing Your Changes
Run the receiver and demo service in separate terminals to test your changes:
```bash
# Terminal 1
node receiver.js --metric "http.*"

# Terminal 2
node examples/demo-service.js
```

## Code Style

- Use meaningful variable names
- Keep functions small and focused
- Add comments for complex logic
- Use consistent indentation (2 spaces)

## Submitting Changes

1. Commit your changes with clear messages
2. Push to your fork
3. Create a Pull Request with:
   - Clear description of changes
   - Why the change is needed
   - Any breaking changes

## Reporting Issues

Please include:
- Node.js version
- Operating system
- Steps to reproduce
- Expected vs actual behavior
- Relevant logs or screenshots

## Questions?

Feel free to open an issue for discussion before making major changes.
