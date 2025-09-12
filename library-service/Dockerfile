# ---- build stage ----
FROM golang:1.22-alpine AS build
WORKDIR /app
RUN apk add --no-cache ca-certificates git
COPY go.mod ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /out/library-service ./cmd/library-service

# ---- runtime stage ----
FROM gcr.io/distroless/base-debian12:nonroot
WORKDIR /
COPY --from=build /out/library-service /library-service
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/library-service"]
