package httpserver

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"example.com/library-service/internal/library"
)

type Server struct{
	repo library.BookRepository
}

func New(repo library.BookRepository) http.Handler { return &Server{repo: repo} }

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	switch {
	case r.URL.Path == "/healthz" && r.Method == http.MethodGet:
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
		return

	case r.URL.Path == "/api/hello" && r.Method == http.MethodGet:
		json.NewEncoder(w).Encode(map[string]string{"message": "Hello from library-service"})
		return

	case r.URL.Path == "/api/books" && r.Method == http.MethodGet:
		json.NewEncoder(w).Encode(s.repo.List())
		return
	case r.URL.Path == "/api/books" && r.Method == http.MethodPost:
		body, _ := io.ReadAll(r.Body)
		var in struct{ Title string `json:"title"` }
		_ = json.Unmarshal(body, &in)
		b, err := s.repo.Create(library.Book{Title: in.Title})
		if err != nil { http.Error(w, err.Error(), http.StatusBadRequest); return }
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(b)
		return

	case strings.HasPrefix(r.URL.Path, "/api/books/"):
		id := strings.TrimPrefix(r.URL.Path, "/api/books/")
		switch r.Method {
		case http.MethodGet:
			if b, ok := s.repo.Get(id); ok { json.NewEncoder(w).Encode(b); return }
			http.NotFound(w, r); return
		case http.MethodPut:
			body, _ := io.ReadAll(r.Body)
			var in struct{ Title string `json:"title"` }
			_ = json.Unmarshal(body, &in)
			b, err := s.repo.Update(library.Book{ID: id, Title: in.Title})
			if err != nil { http.Error(w, err.Error(), http.StatusNotFound); return }
			json.NewEncoder(w).Encode(b); return
		case http.MethodDelete:
			if err := s.repo.Delete(id); err != nil { http.Error(w, err.Error(), http.StatusNotFound); return }
			w.WriteHeader(http.StatusNoContent); return
		}
		if strings.HasSuffix(id, "/rent") && r.Method == http.MethodPost {
			bookID := strings.TrimSuffix(id, "/rent")
			body, _ := io.ReadAll(r.Body)
			var in struct{ Name string `json:"name"` }
			_ = json.Unmarshal(body, &in)
			b, err := s.repo.Rent(bookID, in.Name)
			if err != nil { http.Error(w, err.Error(), http.StatusBadRequest); return }
			json.NewEncoder(w).Encode(b); return
		}
		if strings.HasSuffix(id, "/return") && r.Method == http.MethodPost {
			bookID := strings.TrimSuffix(id, "/return")
			b, err := s.repo.Return(bookID)
			if err != nil { http.Error(w, err.Error(), http.StatusBadRequest); return }
			json.NewEncoder(w).Encode(b); return
		}
	}

	w.WriteHeader(http.StatusNotFound)
}
