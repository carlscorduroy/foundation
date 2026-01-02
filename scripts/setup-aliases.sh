#!/bin/bash
# Setup convenient aliases for foundation project

SHELL_RC="$HOME/.zshrc"

echo "Setting up convenient aliases for foundation project..."
echo ""

# Check if aliases already exist
if grep -q "# Foundation project aliases" "$SHELL_RC" 2>/dev/null; then
    echo "⚠️  Aliases already exist in $SHELL_RC"
    echo ""
    read -p "Replace existing aliases? (yes/no): " -r REPLACE
    
    if [ "$REPLACE" = "yes" ]; then
        # Remove old aliases block
        sed -i.bak '/# Foundation project aliases/,/# End foundation aliases/d' "$SHELL_RC"
        echo "Removed old aliases"
    else
        echo "Setup cancelled."
        exit 0
    fi
fi

# Add new aliases
cat >> "$SHELL_RC" << 'EOF'

# Foundation project aliases
alias fsave='cd /Users/mikee/projects/foundation && ./scripts/save.sh'
alias fdeploy='cd /Users/mikee/projects/foundation && ./scripts/deploy.sh'
alias fbackup='cd /Users/mikee/projects/foundation && ./scripts/backup.sh'
alias fcd='cd /Users/mikee/projects/foundation'
alias fssh='ssh m@172.233.158.142'
alias fstatus='ssh m@172.233.158.142 "sudo systemctl status visionflow"'
alias flogs='ssh m@172.233.158.142 "sudo journalctl -u visionflow -f"'
# End foundation aliases
EOF

echo ""
echo "✓ Aliases added to $SHELL_RC"
echo ""
echo "Available commands:"
echo "  fsave [msg]    - Quick save with optional message"
echo "  fdeploy        - Full deployment (backup + sync + build + restart)"
echo "  fbackup        - Create backup only"
echo "  fcd            - Jump to foundation directory"
echo "  fssh           - SSH to server"
echo "  fstatus        - Check service status"
echo "  flogs          - Watch service logs"
echo ""
echo "To activate now, run: source $SHELL_RC"
echo "Or restart your terminal."
