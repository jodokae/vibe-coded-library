package library

import (
	"testing"
)

func TestMemoryRepoCRUDAndRentReturn(t *testing.T) {
	repo := NewMemoryBookRepository()

	// Create
	created, err := repo.Create(Book{Title: "Dune"})
	if err != nil { t.Fatalf("create error: %v", err) }
	if created.ID == "" { t.Fatalf("expected ID to be set") }
	if created.Status != StatusAvailable { t.Fatalf("expected available, got %s", created.Status) }

	// Get
	got, ok := repo.Get(created.ID)
	if !ok { t.Fatalf("expected to get created book") }
	if got.Title != "Dune" { t.Fatalf("unexpected title: %s", got.Title) }

	// Update
	got.Title = "Dune (Updated)"
	updated, err := repo.Update(got)
	if err != nil { t.Fatalf("update error: %v", err) }
	if updated.Title != "Dune (Updated)" { t.Fatalf("update not applied") }

	// Rent
	rent, err := repo.Rent(created.ID, "Alice")
	if err != nil { t.Fatalf("rent error: %v", err) }
	if rent.Status != StatusRented { t.Fatalf("expected rented, got %s", rent.Status) }
	if rent.RenterName == nil || *rent.RenterName != "Alice" { t.Fatalf("expected renter Alice") }

	// Double rent should fail
	if _, err := repo.Rent(created.ID, "Bob"); err == nil {
		t.Fatalf("expected error on double rent")
	}

	// Return
	ret, err := repo.Return(created.ID)
	if err != nil { t.Fatalf("return error: %v", err) }
	if ret.Status != StatusAvailable || ret.RenterName != nil { t.Fatalf("return not applied") }

	// Delete
	if err := repo.Delete(created.ID); err != nil { t.Fatalf("delete error: %v", err) }
	if _, ok := repo.Get(created.ID); ok { t.Fatalf("expected deleted") }
}

func TestUpdatePreservesStatusAndRenter(t *testing.T) {
	repo := NewMemoryBookRepository()
	b, err := repo.Create(Book{Title: "Book"})
	if err != nil { t.Fatalf("create: %v", err) }
	// Rent to Alice
	b, err = repo.Rent(b.ID, "Alice")
	if err != nil { t.Fatalf("rent: %v", err) }
	if b.Status != StatusRented || b.RenterName == nil || *b.RenterName != "Alice" {
		t.Fatalf("expected rented to Alice, got %+v", b)
	}
	// Update title only
	b2, err := repo.Update(Book{ID: b.ID, Title: "New Title"})
	if err != nil { t.Fatalf("update: %v", err) }
	if b2.Title != "New Title" { t.Fatalf("title not updated") }
	if b2.Status != StatusRented { t.Fatalf("status changed unexpectedly: %v", b2.Status) }
	if b2.RenterName == nil || *b2.RenterName != "Alice" { t.Fatalf("renter cleared unexpectedly: %+v", b2) }
}
