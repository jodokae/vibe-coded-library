import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import BooksTable from './BooksTable.vue'
import { api, type Book } from '../api'

// Mock the API module
vi.mock('../api', () => ({
  api: {
    listBooks: vi.fn(),
    createBook: vi.fn(),
    updateBook: vi.fn(),
    deleteBook: vi.fn(),
    rentBook: vi.fn(),
    returnBook: vi.fn()
  }
}))

const mockApi = vi.mocked(api)

describe('BooksTable', () => {
  const mockBooks: Book[] = [
    { id: '1', title: 'The Hobbit', status: 'available', renterName: null },
    { id: '2', title: '1984', status: 'rented', renterName: 'Alice' },
    { id: '3', title: 'Dune', status: 'available', renterName: null }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    mockApi.listBooks.mockResolvedValue(mockBooks)
  })

  describe('Component Rendering', () => {
    it('should render the library title', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      expect(wrapper.find('h1').text()).toBe('Library')
    })

    it('should render the add book button', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      const addButton = wrapper.find('button')
      expect(addButton.text()).toBe('Add Book')
    })

    it('should render table headers correctly', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      const headers = wrapper.findAll('th')
      expect(headers[0].text()).toBe('Title')
      expect(headers[1].text()).toBe('Status')
      expect(headers[2].text()).toBe('Renter')
      expect(headers[3].text()).toBe('Actions')
    })
  })

  describe('Data Loading', () => {
    it('should show loading state initially', async () => {
      mockApi.listBooks.mockImplementation(() => new Promise(() => {})) // Never resolves

      const wrapper = mount(BooksTable)
      await nextTick()

      expect(wrapper.find('tbody tr td').text()).toBe('Loading...')
    })

    it('should load and display books on mount', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick() // Wait for API call to resolve

      expect(mockApi.listBooks).toHaveBeenCalled()

      const rows = wrapper.findAll('tbody tr')
      expect(rows).toHaveLength(3)

      expect(rows[0].text()).toContain('The Hobbit')
      expect(rows[0].text()).toContain('available')
      expect(rows[1].text()).toContain('1984')
      expect(rows[1].text()).toContain('rented')
      expect(rows[1].text()).toContain('Alice')
    })

    it('should display error message when API fails', async () => {
      mockApi.listBooks.mockRejectedValue(new Error('Network error'))

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      expect(wrapper.find('[style*="color: red"]').text()).toBe('Error: Network error')
    })
  })

  describe('Add Book Modal', () => {
    it('should open add modal when add button is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      await wrapper.find('button').trigger('click')

      expect(wrapper.find('.modal').exists()).toBe(true)
      expect(wrapper.find('#add-title').text()).toBe('Add a new book')
    })

    it('should close add modal when cancel is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      await wrapper.find('button').trigger('click') // Open modal
      await wrapper.findAll('.modal-actions button')[1].trigger('click') // Cancel button

      expect(wrapper.find('.modal').exists()).toBe(false)
    })

    it('should create book when form is submitted with valid title', async () => {
      mockApi.createBook.mockResolvedValue({ id: '4', title: 'New Book', status: 'available', renterName: null })

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      await wrapper.find('button').trigger('click') // Open modal

      const input = wrapper.find('.modal input')
      await input.setValue('New Book')

      await wrapper.findAll('.modal-actions button')[0].trigger('click') // Add book button
      await nextTick()

      expect(mockApi.createBook).toHaveBeenCalledWith('New Book')
      expect(mockApi.listBooks).toHaveBeenCalledTimes(2) // Initial load + refresh after add
      expect(wrapper.find('.modal').exists()).toBe(false)
    })

    it('should not create book with empty title', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      await wrapper.find('button').trigger('click') // Open modal
      await wrapper.findAll('.modal-actions button')[0].trigger('click') // Add book button with empty title

      expect(mockApi.createBook).not.toHaveBeenCalled()
    })
  })

  describe('Edit Book Modal', () => {
    it('should open edit modal when edit button is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const editButton = wrapper.findAll('button').find(btn => btn.text() === 'Edit')
      await editButton?.trigger('click')

      expect(wrapper.find('.modal').exists()).toBe(true)
      expect(wrapper.find('#edit-title-label').text()).toBe('Edit book title')
      expect(wrapper.find('.modal input').element.value).toBe('The Hobbit')
    })

    it('should close edit modal when cancel is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const editButton = wrapper.findAll('button').find(btn => btn.text() === 'Edit')
      await editButton?.trigger('click')

      // Verify modal is open and has content
      expect(wrapper.find('.modal').exists()).toBe(true)
      expect(wrapper.find('.modal input').element.value).toBe('The Hobbit')

      // Click cancel button
      await wrapper.findAll('.modal-actions button')[1].trigger('click')

      // Verify modal is closed and state is reset
      expect(wrapper.find('.modal').exists()).toBe(false)
    })

    it('should update book when edit form is submitted', async () => {
      mockApi.updateBook.mockResolvedValue({ id: '1', title: 'Updated Title', status: 'available', renterName: null })

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const editButton = wrapper.findAll('button').find(btn => btn.text() === 'Edit')
      await editButton?.trigger('click')

      const input = wrapper.find('.modal input')
      await input.setValue('Updated Title')

      await wrapper.findAll('.modal-actions button')[0].trigger('click') // Save button
      await nextTick()

      expect(mockApi.updateBook).toHaveBeenCalledWith('1', 'Updated Title')
      expect(mockApi.listBooks).toHaveBeenCalledTimes(2) // Initial load + refresh after edit
    })
  })

  describe('Rent Book Modal', () => {
    it('should open rent modal when rent button is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click')

      expect(wrapper.find('.modal').exists()).toBe(true)
      expect(wrapper.find('#rent-title').text()).toBe('Rent book')
      expect(wrapper.text()).toContain('You are renting "The Hobbit"')
    })

    it('should close rent modal when cancel is clicked', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click')

      // Verify modal is open
      expect(wrapper.find('.modal').exists()).toBe(true)
      expect(wrapper.text()).toContain('You are renting "The Hobbit"')

      // Add some content to the input
      const input = wrapper.find('.modal input')
      await input.setValue('Test Renter')

      // Click cancel button
      await wrapper.findAll('.modal-actions button')[1].trigger('click')

      // Verify modal is closed and state is reset
      expect(wrapper.find('.modal').exists()).toBe(false)
    })

    it('should rent book when form is submitted with renter name', async () => {
      mockApi.rentBook.mockResolvedValue({ id: '1', title: 'The Hobbit', status: 'rented', renterName: 'Bob' })

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click')

      const input = wrapper.find('.modal input')
      await input.setValue('Bob')

      await wrapper.findAll('.modal-actions button')[0].trigger('click') // Rent book button
      await nextTick()

      expect(mockApi.rentBook).toHaveBeenCalledWith('1', 'Bob')
      expect(mockApi.listBooks).toHaveBeenCalledTimes(2)
    })

    it('should not rent book with empty renter name', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click')

      await wrapper.findAll('.modal-actions button')[0].trigger('click') // Rent book button with empty name

      expect(mockApi.rentBook).not.toHaveBeenCalled()
    })
  })

  describe('Book Actions', () => {
    it('should delete book when delete button is clicked', async () => {
      mockApi.deleteBook.mockResolvedValue(undefined)

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const deleteButton = wrapper.findAll('button').find(btn => btn.text() === 'Delete')
      await deleteButton?.trigger('click')

      expect(mockApi.deleteBook).toHaveBeenCalledWith('1')
      expect(mockApi.listBooks).toHaveBeenCalledTimes(2) // Initial load + refresh after delete
    })

    it('should return book when return button is clicked', async () => {
      mockApi.returnBook.mockResolvedValue({ id: '2', title: '1984', status: 'available', renterName: null })

      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const returnButton = wrapper.findAll('button').find(btn => btn.text() === 'Return')
      await returnButton?.trigger('click')

      expect(mockApi.returnBook).toHaveBeenCalledWith('2')
      expect(mockApi.listBooks).toHaveBeenCalledTimes(2) // Initial load + refresh after return
    })

    it('should show rent button for available books', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rows = wrapper.findAll('tbody tr')
      const availableBookRow = rows[0] // The Hobbit is available

      expect(availableBookRow.text()).toContain('Rent')
      expect(availableBookRow.text()).not.toContain('Return')
    })

    it('should show return button for rented books', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rows = wrapper.findAll('tbody tr')
      const rentedBookRow = rows[1] // 1984 is rented

      expect(rentedBookRow.text()).toContain('Return')
      expect(rentedBookRow.text()).not.toContain('Rent')
    })
  })

  describe('Modal Accessibility', () => {
    it('should have proper ARIA attributes for rent modal', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click')

      const modal = wrapper.find('.modal')
      expect(modal.attributes('role')).toBe('dialog')
      expect(modal.attributes('aria-modal')).toBe('true')
      expect(modal.attributes('aria-labelledby')).toBe('rent-title')
      expect(modal.attributes('aria-describedby')).toBe('rent-desc')
    })

    it('should have proper ARIA attributes for add modal', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      await wrapper.find('button').trigger('click') // Open add modal

      const modal = wrapper.find('.modal')
      expect(modal.attributes('role')).toBe('dialog')
      expect(modal.attributes('aria-modal')).toBe('true')
      expect(modal.attributes('aria-labelledby')).toBe('add-title')
      expect(modal.attributes('aria-describedby')).toBe('add-desc')
    })

    it('should have proper ARIA attributes for edit modal', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      const editButton = wrapper.findAll('button').find(btn => btn.text() === 'Edit')
      await editButton?.trigger('click')

      const modal = wrapper.find('.modal')
      expect(modal.attributes('role')).toBe('dialog')
      expect(modal.attributes('aria-modal')).toBe('true')
      expect(modal.attributes('aria-labelledby')).toBe('edit-title-label')
      expect(modal.attributes('aria-describedby')).toBe('edit-desc')
    })
  })

  describe('Reactive State Management', () => {
    it('should properly reset form state when modals are closed', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()

      // Test add modal
      await wrapper.find('button').trigger('click') // Open add modal
      const addInput = wrapper.find('.modal input')
      await addInput.setValue('Test Title')
      await wrapper.findAll('.modal-actions button')[1].trigger('click') // Cancel

      // Reopen and check input is cleared
      await wrapper.find('button').trigger('click')
      expect(wrapper.find('.modal input').element.value).toBe('')
    })

    it('should handle multiple modal states correctly', async () => {
      const wrapper = mount(BooksTable)
      await nextTick()
      await nextTick()

      // Only one modal should be open at a time
      await wrapper.find('button').trigger('click') // Open add modal
      expect(wrapper.findAll('.modal')).toHaveLength(1)

      await wrapper.findAll('.modal-actions button')[1].trigger('click') // Cancel add modal

      const rentButton = wrapper.findAll('button').find(btn => btn.text() === 'Rent')
      await rentButton?.trigger('click') // Open rent modal
      expect(wrapper.findAll('.modal')).toHaveLength(1)
    })
  })
})
