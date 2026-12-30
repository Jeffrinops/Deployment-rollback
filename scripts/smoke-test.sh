#!/bin/bash

URL="http://localhost:8081/api/coupons"

echo "Testing v2 coupon functionality..."

RESPONSE=$(curl -s -w "\n%{http_code}" \
  -X POST "$URL" \
  -H "Content-Type: application/json" \
  -d '{"code":"FOOD10","subtotal":500}')

HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q '"valid":true'; then
    echo "Smoke test PASSED"
    exit 0
else
    echo "Smoke test FAILED"
    echo "HTTP Status: $HTTP_CODE"
    echo "Response: $BODY"
    exit 1
fi
