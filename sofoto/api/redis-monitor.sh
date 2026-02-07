if [ -f .env ]; then
    source .env
fi

REDIS_HOST="${BULL_REDIS_HOST}"
REDIS_PORT="${BULL_REDIS_PORT}"
TIMEOUT=1
STATUS_FILE="/tmp/redis_monitor_status"
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL}"

send_slack_alert() {
    local color="$1"
    local text="$2"
    local fields="$3"

    local payload=$(cat <<EOF
{
    "username": "Redis Alerts",
    "text": "$text",
    "attachments": [
        {
            "fallback": "$text",
            "color": "$color",
            "fields": $fields
        }
    ]
}
EOF
)

    echo "Sending Slack notification"
    echo "$payload" > /tmp/slack_payload.json
    
    response=$(curl -s -X POST -H 'Content-type: application/json' \
        --data "@/tmp/slack_payload.json" "$SLACK_WEBHOOK_URL" -w "\n%{http_code}")
    
    http_code=$(echo "$response" | tail -n1)
    if [[ "$http_code" == "200" ]]; then
        echo "Notification sent."
    else
        echo "Failed to send notification. HTTP Code: $http_code"
        echo "Response: $(echo "$response" | head -n -1)"
    fi
}

check_redis() {
    echo "Checking Redis connection on: $REDIS_HOST:$REDIS_PORT..."
    (echo > /dev/tcp/"$REDIS_HOST"/"$REDIS_PORT") >/dev/null 2>&1
    local result=$?
    if [[ $result -eq 0 ]]; then
        echo "Redis online"
    else
        echo "Redis offline"
    fi
    return $result
}

main() {
    previous_status=$(cat "$STATUS_FILE" 2>/dev/null || echo "up")

    if check_redis; then
        current_status="up"
        if [[ "$previous_status" == "down" ]]; then
            fields=$(cat <<EOF
[
    {"title": "Status","value": "Operational","short": true},
    {"title": "Redis Host","value": "$REDIS_HOST","short": true},
    {"title": "Redis Port","value": "$REDIS_PORT","short": true},
    {"title": "Recovered at","value": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")","short": false}
]
EOF
            )
            send_slack_alert "#36a64f" "Redis is back online" "$fields"
        else
            echo "Redis still online, no notification required."
        fi
    else
        current_status="down"
        if [[ "$previous_status" == "up" ]]; then
            fields=$(cat <<EOF
[
    {"title": "Status","value": "Error","short": true},
    {"title": "Error Type","value": "Connection Failed","short": true},
    {"title": "Redis Host","value": "$REDIS_HOST","short": true},
    {"title": "Redis Port","value": "$REDIS_PORT","short": true},
    {"title": "Timestamp","value": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")","short": false}
]
EOF
            )
            send_slack_alert "#FF0000" "Redis Connection Alert" "$fields"
        else
            echo "Redis still offline."
        fi
    fi

    echo "$current_status" > "$STATUS_FILE"
    echo "Current saved status: $current_status"
}

main
