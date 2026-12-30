#!/bin/bash

VERSION=${1:-v2}

if [[ "$VERSION" != "v1" && "$VERSION" != "v2" ]]; then
    echo "Usage: ./scripts/deploy.sh v1|v2"
    exit 1
fi

echo "Deploying $VERSION..."

sudo docker compose --profile v1 --profile v2 down

sudo docker compose --profile "$VERSION" up --build -d

sleep 5

echo "Checking application health..."

if ! curl -fsS http://localhost:8081/api/health; then
    echo "Health check FAILED"
    exit 1
fi

echo

if [[ "$VERSION" == "v2" ]]; then
    echo "Running functional smoke test..."

    if ./scripts/smoke-test.sh; then
        echo "Deployment v2 PASSED"
        exit 0
    else
        echo "Deployment v2 FAILED"
        echo "Rolling back to v1..."

        sudo docker compose --profile v1 --profile v2 down

        sudo docker compose --profile v1 up --build -d

        sleep 5

        if curl -fsS http://localhost:8081/api/health; then
            echo
            echo "Rollback successful. v1 is running."
            exit 0
        else
            echo
            echo "Rollback FAILED!"
            exit 1
        fi
    fi
fi

echo "Deployment v1 completed successfully."
