#!/bin/bash
set -e

# Work around git config issue
export GIT_CONFIG_GLOBAL=/dev/null
export GIT_CONFIG_SYSTEM=/dev/null

cd "$(dirname "$0")"

echo "Initializing git repository..."
git init

echo "Configuring git user..."
git config user.name "Mina Azib"
git config user.email "mina.azib@example.com"

echo "Adding files..."
git add .

echo "Checking status..."
git status

echo ""
echo "Ready to commit! Run:"
echo "  git commit -m 'Initial commit: OpenTelemetry Metrics Listener v1.0.0'"
echo ""
echo "Or to commit now:"
read -p "Commit now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git commit -m "Initial commit: OpenTelemetry Metrics Listener v1.0.0"
    echo ""
    echo "✅ Repository created and committed!"
    echo ""
    echo "Next steps:"
    echo "  1. Create a remote repository (GitHub, GitLab, etc.)"
    echo "  2. Add remote: git remote add origin <your-repo-url>"
    echo "  3. Push: git push -u origin main"
fi
