<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api, type Book } from '../api'

const books = ref<Book[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const newTitle = ref('')
const editingId = ref<string | null>(null)
const editingTitle = ref('')
const renterName = ref('')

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

async function addBook() {
  if (!newTitle.value.trim()) return
  await api.createBook(newTitle.value.trim())
  newTitle.value = ''
  await refresh()
}

async function saveTitle(b: Book) {
  if (editingId.value !== b.id) return
  await api.updateBook(b.id, editingTitle.value)
  editingId.value = null
  editingTitle.value = ''
  await refresh()
}

async function del(b: Book) {
  await api.deleteBook(b.id)
  await refresh()
}

async function rent(b: Book) {
  if (!renterName.value.trim()) return
  await api.rentBook(b.id, renterName.value.trim())
  renterName.value = ''
  await refresh()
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
      <input v-model="newTitle" placeholder="New book title" />
      <button @click="addBook">Add Book</button>
      <input v-model="renterName" placeholder="Renter name" />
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
            <template v-if="editingId === b.id">
              <input v-model="editingTitle" />
              <button @click="saveTitle(b)">Save</button>
              <button @click="editingId = null; editingTitle = ''">Cancel</button>
            </template>
            <template v-else>
              {{ b.title }}
              <button @click="() => { editingId = b.id; editingTitle = b.title }">Edit</button>
            </template>
          </td>
          <td>{{ b.status }}</td>
          <td>{{ b.renterName || '-' }}</td>
          <td>
            <button @click="del(b)">Delete</button>
            <button v-if="b.status === 'available'" @click="rent(b)">Rent</button>
            <button v-else @click="ret(b)">Return</button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
  
</template>

<style scoped>
table { width: 100%; }
th { text-align: left; }
button { margin-left: 6px; }
</style>


