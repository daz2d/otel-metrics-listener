# Deployment & Sharing Checklist

Use this checklist when sharing the tool with your team or deploying to shared environments.

## Pre-Share Checklist

- [x] ✅ Code organized into logical directories
- [x] ✅ Documentation complete and clear
- [x] ✅ Examples and demos included
- [x] ✅ `.gitignore` configured properly
- [x] ✅ `package.json` has proper metadata
- [x] ✅ MIT License included
- [ ] 🔲 Add your name/team to `package.json` author field
- [ ] 🔲 Add repository URL if using git

## Sharing with Team

### Option 1: Git Repository (Recommended)
```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Initial commit: OpenTelemetry Metrics Listener"

# Push to your team's git server
git remote add origin <your-repo-url>
git push -u origin main
```

### Option 2: Zip Archive
```bash
# Create archive (excludes node_modules)
zip -r otel-metrics-listener.zip . -x "node_modules/*" "*.log"

# Share the zip file with team
# Recipients run: unzip otel-metrics-listener.zip && npm install
```

### Option 3: Internal npm Registry
```bash
# If your company has an internal npm registry
npm publish --registry=<your-registry-url>
```

## Team Onboarding

Share these files with new users:
1. **SHARING.md** - Overview for team members
2. **QUICKSTART.md** - Get started in 5 minutes
3. **README.md** - Full documentation

## Customization for Your Team

### Update Author Info
Edit `package.json`:
```json
{
  "author": "Your Team Name <team@company.com>",
  "repository": {
    "type": "git",
    "url": "https://github.com/yourorg/otel-metrics-listener"
  }
}
```

### Create Team-Specific Scripts
Add to `package.json`:
```json
{
  "scripts": {
    "watch-errors": "node receiver.js --attr 'http.status_code=500' --log errors.log",
    "watch-prod": "node receiver.js --service 'prod-api' --log prod.log",
    "watch-staging": "node receiver.js --service 'staging-api'"
  }
}
```

### Add Team Examples
Create `examples/team-setup.js` with your specific configuration.

## Production Considerations

⚠️ **Important**: This tool is designed for **development and debugging**, not production monitoring.

For production, use:
- OpenTelemetry Collector
- Prometheus + Grafana
- DataDog, New Relic, etc.

This tool is perfect for:
- Local development
- Debugging metric issues
- Understanding metric structure
- Testing metric integrations

## Security Notes

- 🔒 Don't commit sensitive data to logs
- 🔒 Don't expose receiver port to public internet
- 🔒 Use filtering to avoid logging PII
- 🔒 Clean up log files regularly

## Support & Maintenance

Designate a team member to:
- Answer questions about the tool
- Review contributions
- Keep dependencies updated
- Share best practices

## Getting Help

Team members can:
1. Check documentation in `docs/`
2. Try examples in `examples/`
3. Ask the person who shared this tool
4. Read inline code comments

---

## Ready to Share?

Update these fields, then share away:
- [ ] Author in `package.json`
- [ ] Repository URL (if applicable)
- [ ] Team-specific examples (optional)
- [ ] Custom npm scripts (optional)

**Happy Sharing! 🚀**
