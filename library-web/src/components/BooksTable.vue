<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api, type Book } from '../api'

const books = ref<Book[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const newTitle = ref('')
// Rent modal state
const showRentModal = ref(false)
const rentTarget = ref<Book | null>(null)
const rentName = ref('')

// Add modal state
const showAddModal = ref(false)

// Edit modal state
const showEditModal = ref(false)
const editTarget = ref<Book | null>(null)
const editTitle = ref('')

async function refresh() {
  loading.value = true
  error.value = null
  try {
    books.value = await api.listBooks()
  } catch (e) {
    error.value = String(e)
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  newTitle.value = ''
  showAddModal.value = true
}

async function confirmAdd() {
  if (!newTitle.value.trim()) return
  await api.createBook(newTitle.value.trim())
  newTitle.value = ''
  showAddModal.value = false
  await refresh()
}

function cancelAdd() {
  newTitle.value = ''
  showAddModal.value = false
}

function openEditModal(b: Book) {
  editTarget.value = b
  editTitle.value = b.title
  showEditModal.value = true
}

async function confirmEdit() {
  if (!editTarget.value) return
  const t = editTitle.value.trim()
  if (!t) return
  await api.updateBook(editTarget.value.id, t)
  showEditModal.value = false
  editTarget.value = null
  editTitle.value = ''
  await refresh()
}

function cancelEdit() {
  showEditModal.value = false
  editTarget.value = null
  editTitle.value = ''
}

async function del(b: Book) {
  await api.deleteBook(b.id)
  await refresh()
}

function openRentModal(b: Book) {
  rentTarget.value = b
  rentName.value = ''
  showRentModal.value = true
}

async function confirmRent() {
  if (!rentTarget.value) return
  if (!rentName.value.trim()) return
  await api.rentBook(rentTarget.value.id, rentName.value.trim())
  showRentModal.value = false
  rentTarget.value = null
  rentName.value = ''
  await refresh()
}

function cancelRent() {
  showRentModal.value = false
  rentTarget.value = null
  rentName.value = ''
}

async function ret(b: Book) {
  await api.returnBook(b.id)
  await refresh()
}

onMounted(refresh)
</script>

<template>
  <section>
    <h1>Library</h1>
    <div v-if="error" style="color: red">{{ error }}</div>
    <div style="margin: 12px 0; display: flex; gap: 8px; align-items: center;">
      <button @click="openAddModal">Add Book</button>
    </div>

    <table border="1" cellpadding="6" cellspacing="0">
      <thead>
        <tr>
          <th>Title</th>
          <th>Status</th>
          <th>Renter</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td colspan="4">Loading...</td>
        </tr>
        <tr v-for="b in books" :key="b.id">
          <td>
            {{ b.title }}
            <button @click="openEditModal(b)">Edit</button>
          </td>
          <td>{{ b.status }}</td>
          <td>{{ b.renterName || '-' }}</td>
          <td>
            <button @click="del(b)">Delete</button>
            <button v-if="b.status === 'available'" @click="openRentModal(b)">Rent</button>
            <button v-else @click="ret(b)">Return</button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Rent Modal -->
    <div v-if="showRentModal" class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="rent-title" aria-describedby="rent-desc">
        <h3 id="rent-title">Rent book</h3>
        <p id="rent-desc" v-if="rentTarget">
          You are renting <strong>"{{ rentTarget.title }}"</strong>. Please enter the renter's name.
        </p>
        <label style="display: block; margin-top: 8px;">
          Renter name
          <input v-model="rentName" placeholder="e.g. Alice" autofocus />
        </label>
        <div class="modal-actions">
          <button @click="confirmRent">Rent book</button>
          <button @click="cancelRent">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Add Modal -->
    <div v-if="showAddModal" class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="add-title" aria-describedby="add-desc">
        <h3 id="add-title">Add a new book</h3>
        <p id="add-desc">Enter the title for the new book.</p>
        <label style="display: block; margin-top: 8px;">
          Title
          <input v-model="newTitle" placeholder="e.g. The Hobbit" autofocus />
        </label>
        <div class="modal-actions">
          <button @click="confirmAdd">Add book</button>
          <button @click="cancelAdd">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-backdrop">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="edit-title-label" aria-describedby="edit-desc">
        <h3 id="edit-title-label">Edit book title</h3>
        <p id="edit-desc" v-if="editTarget">
          Update the title for <strong>"{{ editTarget.title }}"</strong>.
        </p>
        <label style="display: block; margin-top: 8px;">
          Title
          <input v-model="editTitle" placeholder="New title" autofocus />
        </label>
        <div class="modal-actions">
          <button @click="confirmEdit">Save</button>
          <button @click="cancelEdit">Cancel</button>
        </div>
      </div>
    </div>
  </section>
  
</template>

<style scoped>
table { width: 100%; }
th { text-align: left; }
button { margin-left: 6px; }
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal {
  background: white;
  padding: 16px;
  border-radius: 8px;
  min-width: 300px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
.modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  justify-content: flex-end;
}

@media (prefers-color-scheme: dark) {
  .modal-backdrop { background: rgba(0,0,0,0.6); }
  .modal {
    background: #1f2937; /* slate-800 */
    color: #f3f4f6;      /* gray-100 */
    box-shadow: 0 10px 30px rgba(0,0,0,0.6);
  }
  input {
    background: #111827; /* gray-900 */
    color: #f9fafb;      /* gray-50 */
    border: 1px solid #374151; /* gray-700 */
  }
  button {
    background: #374151; /* gray-700 */
    color: #f9fafb;
    border: 1px solid #4b5563;
  }
}
</style>


