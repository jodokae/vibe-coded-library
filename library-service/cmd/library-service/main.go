package main

import (
	"log"
	"net/http"
	"os"

	"example.com/library-service/internal/httpserver"
	"example.com/library-service/internal/library"
)

func main() {
	addr := getEnv("PORT", "8080")
	repo := library.NewMemoryBookRepository()
	h := httpserver.New(repo)
	log.Printf("library-service listening on :%s", addr)
	if err := http.ListenAndServe(":"+addr, h); err != nil {
		log.Fatal(err)
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
