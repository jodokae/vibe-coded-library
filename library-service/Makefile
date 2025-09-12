BINARY=library-service

.PHONY: build test run lint

build:
	GO111MODULE=on go build -o bin/$(BINARY) ./cmd/library-service

test:
	go test ./...

run:
	go run ./cmd/library-service

lint:
	@golangci-lint run || (echo "Install golangci-lint: https://golangci-lint.run/usage/install/" && false)
