import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api, type Book } from './api'

// Mock fetch globally
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('API Layer', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  describe('http function', () => {
    it('should make successful GET request', async () => {
      const mockBooks: Book[] = [
        { id: '1', title: 'Test Book', status: 'available', renterName: null }
      ]

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockBooks
      })

      const result = await api.listBooks()

      expect(mockFetch).toHaveBeenCalledWith('/api/books', {
        headers: { 'content-type': 'application/json' }
      })
      expect(result).toEqual(mockBooks)
    })

    it('should handle HTTP errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        text: async () => 'Book not found'
      })

      await expect(api.listBooks()).rejects.toThrow('404 Not Found: Book not found')
    })

    it('should handle 204 No Content responses', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204
      })

      const result = await api.deleteBook('1')
      expect(result).toBeUndefined()
    })
  })

  describe('Book operations', () => {
    it('should create a new book', async () => {
      const newBook: Book = { id: '1', title: 'New Book', status: 'available', renterName: null }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => newBook
      })

      const result = await api.createBook('New Book')

      expect(mockFetch).toHaveBeenCalledWith('/api/books', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'New Book' })
      })
      expect(result).toEqual(newBook)
    })

    it('should update a book', async () => {
      const updatedBook: Book = { id: '1', title: 'Updated Book', status: 'available', renterName: null }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => updatedBook
      })

      const result = await api.updateBook('1', 'Updated Book')

      expect(mockFetch).toHaveBeenCalledWith('/api/books/1', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ title: 'Updated Book' })
      })
      expect(result).toEqual(updatedBook)
    })

    it('should delete a book', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 204
      })

      await api.deleteBook('1')

      expect(mockFetch).toHaveBeenCalledWith('/api/books/1', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' }
      })
    })

    it('should rent a book', async () => {
      const rentedBook: Book = { id: '1', title: 'Test Book', status: 'rented', renterName: 'Alice' }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => rentedBook
      })

      const result = await api.rentBook('1', 'Alice')

      expect(mockFetch).toHaveBeenCalledWith('/api/books/1/rent', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: 'Alice' })
      })
      expect(result).toEqual(rentedBook)
    })

    it('should return a book', async () => {
      const returnedBook: Book = { id: '1', title: 'Test Book', status: 'available', renterName: null }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => returnedBook
      })

      const result = await api.returnBook('1')

      expect(mockFetch).toHaveBeenCalledWith('/api/books/1/return', {
        method: 'POST',
        headers: { 'content-type': 'application/json' }
      })
      expect(result).toEqual(returnedBook)
    })
  })
})
