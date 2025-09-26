package httpserver

import (
    "encoding/json"
    "net/http"
    "net/http/httptest"
    "strings"
    "testing"

    "example.com/library-service/internal/library"
)

func TestHealthz(t *testing.T) {
	hs := New(library.NewMemoryBookRepository())
	r := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	w := httptest.NewRecorder()

	hs.ServeHTTP(w, r)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var m map[string]string
	if err := json.Unmarshal(w.Body.Bytes(), &m); err != nil {
		t.Fatal(err)
	}
	if m["status"] != "ok" {
		t.Fatalf("expected status ok, got %v", m["status"])
	}
}

func TestHello(t *testing.T) {
	hs := New(library.NewMemoryBookRepository())
	r := httptest.NewRequest(http.MethodGet, "/api/hello", nil)
	w := httptest.NewRecorder()

	hs.ServeHTTP(w, r)

	if w.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", w.Code)
	}
	var m map[string]string
	if err := json.Unmarshal(w.Body.Bytes(), &m); err != nil {
		t.Fatal(err)
	}
	if m["message"] == "" {
		t.Fatalf("expected message, got empty")
	}
}

func TestPutPreservesRentalState(t *testing.T) {
    repo := library.NewMemoryBookRepository()
    // Seed: create and rent a book
    b, err := repo.Create(library.Book{Title: "Initial"})
    if err != nil { t.Fatalf("create: %v", err) }
    if _, err := repo.Rent(b.ID, "Alice"); err != nil { t.Fatalf("rent: %v", err) }

    hs := New(repo)
    srv := httptest.NewServer(hs)
    defer srv.Close()

    // PUT update title
    req, _ := http.NewRequest(http.MethodPut, srv.URL+"/api/books/"+b.ID, strings.NewReader(`{"title":"Updated"}`))
    req.Header.Set("content-type", "application/json")
    res, err := http.DefaultClient.Do(req)
    if err != nil { t.Fatalf("put: %v", err) }
    res.Body.Close()
    if res.StatusCode != http.StatusOK { t.Fatalf("expected 200, got %d", res.StatusCode) }

    // GET and verify still rented to Alice and title updated
    gr, err := http.Get(srv.URL+"/api/books/"+b.ID)
    if err != nil { t.Fatalf("get: %v", err) }
    defer gr.Body.Close()
    if gr.StatusCode != http.StatusOK { t.Fatalf("expected 200, got %d", gr.StatusCode) }
    var out library.Book
    if err := json.NewDecoder(gr.Body).Decode(&out); err != nil { t.Fatalf("decode: %v", err) }
    if out.Title != "Updated" { t.Fatalf("title not updated: %s", out.Title) }
    if out.Status != library.StatusRented { t.Fatalf("status changed: %s", out.Status) }
    if out.RenterName == nil || *out.RenterName != "Alice" { t.Fatalf("renter changed: %+v", out.RenterName) }
}
