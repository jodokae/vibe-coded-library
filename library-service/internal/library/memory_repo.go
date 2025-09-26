package library

import (
	"errors"
	"sync"
	"time"
)

// MemoryBookRepository is a concurrent-safe in-memory implementation.
type MemoryBookRepository struct {
	mu    sync.RWMutex
	books map[string]Book
}

func NewMemoryBookRepository() *MemoryBookRepository {
	return &MemoryBookRepository{books: make(map[string]Book)}
}

func (r *MemoryBookRepository) Create(book Book) (Book, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if book.ID == "" {
		book.ID = generateID()
	}
	book.Status = StatusAvailable
	book.RenterName = nil
	r.books[book.ID] = book
	return book, nil
}

func (r *MemoryBookRepository) Get(id string) (Book, bool) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	b, ok := r.books[id]
	return b, ok
}

func (r *MemoryBookRepository) List() []Book {
	r.mu.RLock()
	defer r.mu.RUnlock()
	res := make([]Book, 0, len(r.books))
	for _, b := range r.books {
		res = append(res, b)
	}
	return res
}

func (r *MemoryBookRepository) Update(book Book) (Book, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
    existing, ok := r.books[book.ID]
    if !ok {
		return Book{}, errors.New("book not found")
	}
    // Preserve non-updatable fields (status, renter)
    existing.Title = book.Title
    r.books[book.ID] = existing
    return existing, nil
}

func (r *MemoryBookRepository) Delete(id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	if _, ok := r.books[id]; !ok {
		return errors.New("book not found")
	}
	delete(r.books, id)
	return nil
}

func (r *MemoryBookRepository) Rent(id string, renterName string) (Book, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	b, ok := r.books[id]
	if !ok {
		return Book{}, errors.New("book not found")
	}
	if b.Status == StatusRented {
		return Book{}, errors.New("book already rented")
	}
	b.Status = StatusRented
	b.RenterName = &renterName
	r.books[id] = b
	return b, nil
}

func (r *MemoryBookRepository) Return(id string) (Book, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	b, ok := r.books[id]
	if !ok {
		return Book{}, errors.New("book not found")
	}
	if b.Status != StatusRented {
		return Book{}, errors.New("book is not rented")
	}
	b.Status = StatusAvailable
	b.RenterName = nil
	r.books[id] = b
	return b, nil
}

// generateID returns a simple time-based ID; replace with UUID later if needed.
func generateID() string {
	return time.Now().UTC().Format("20060102T150405.000000000")
}


