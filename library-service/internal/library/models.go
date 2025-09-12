package library

// Domain models and types for the library manager.

type Status string

const (
	StatusAvailable Status = "available"
	StatusRented    Status = "rented"
)

type Book struct {
	ID         string  `json:"id"`
	Title      string  `json:"title"`
	Status     Status  `json:"status"`
	RenterName *string `json:"renterName,omitempty"`
}


