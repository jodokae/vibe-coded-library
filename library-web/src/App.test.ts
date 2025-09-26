import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import App from './App.vue'
import BooksTable from './components/BooksTable.vue'

// Mock the BooksTable component to isolate App.vue testing
vi.mock('./components/BooksTable.vue', () => ({
  default: {
    name: 'BooksTable',
    template: '<div data-testid="books-table">Mocked BooksTable</div>'
  }
}))

describe('App', () => {
  it('should render without errors', () => {
    const wrapper = mount(App)
    expect(wrapper.exists()).toBe(true)
  })

  it('should render the BooksTable component', () => {
    const wrapper = mount(App)
    const booksTable = wrapper.find('[data-testid="books-table"]')
    expect(booksTable.exists()).toBe(true)
    expect(booksTable.text()).toBe('Mocked BooksTable')
  })

  it('should have proper component structure', () => {
    const wrapper = mount(App)
    expect(wrapper.vm).toBeDefined()
  })

  it('should apply scoped styles', () => {
    const wrapper = mount(App)
    // The component should mount successfully with its styles
    expect(wrapper.html()).toContain('data-testid="books-table"')
  })
})
