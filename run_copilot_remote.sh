#!/bin/bash

SESSION_NAME="copilot_session"
PROMPT="Explain what this project does"

# Kill existing session if it exists
tmux has-session -t "$SESSION_NAME" 2>/dev/null
if [ $? -eq 0 ]; then
    tmux kill-session -t "$SESSION_NAME"
fi

# Start copilot in tmux
tmux new-session -d -s "$SESSION_NAME" "copilot"

# Give Copilot time to start
sleep 1

# Send the message to Copilot
tmux send-keys -t "$SESSION_NAME" "$PROMPT" C-m

# Wait 10 seconds after copilot exits (or user sees output)
tmux send-keys -t "$SESSION_NAME" "echo ''; echo 'Closing in 10 seconds...'; sleep 10" C-m

echo "Copilot started and message sent."
echo "Attach with: tmux attach -t $SESSION_NAME"
