package httpserver

import (
	"encoding/json"
	"net/http"
)

type Server struct{}

func New() http.Handler { return &Server{} }

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path == "/healthz" {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
		return
	}
	w.WriteHeader(http.StatusNotFound)
}
