package library

// Repository abstracts storage for books to allow swapping implementations.

type BookRepository interface {
	Create(book Book) (Book, error)
	Get(id string) (Book, bool)
	List() []Book
	Update(book Book) (Book, error)
	Delete(id string) error
	Rent(id string, renterName string) (Book, error)
	Return(id string) (Book, error)
}


