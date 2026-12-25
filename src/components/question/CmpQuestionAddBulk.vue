<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuestionStore } from '@/stores/questions'
import { parseBulk } from '@/utils/questions'
import type { QuestionData } from '@/types'

const questionStore = useQuestionStore()
const router = useRouter()
const input = ref('')
const drafts = ref<QuestionData[]>([])

function preview() {
  drafts.value.push(...parseBulk(input.value))
  input.value = ''
}

function clear() {
  drafts.value = []
  input.value = ''
}

async function insert() {
  if (await questionStore.createMany(drafts.value.map((draft) => ({ ...draft })))) {
    clear()
    router.push({ name: 'question-listing' })
  }
}
</script>

<template>
  <div class="text-white mt-3">
    <h2 class="my-3">Add Bulk</h2>
    <div class="mb-3">
      <textarea v-model="input" class="form-control" rows="10"></textarea>
      <small class="form-text text-white">
        Use Excel or <a href="https://docs.google.com/spreadsheets/u/0/">Google Spreadsheets</a> to add
      </small>
    </div>
    <button class="btn btn-success" @click="preview">Submit</button>
    <template v-if="drafts.length">
      <table class="table table-dark mt-5">
        <thead>
          <tr>
            <th>Original</th>
            <th>Learning</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(draft, index) in drafts" :key="index">
            <td><input v-model="draft.original" type="text" class="form-control" placeholder="Original . . ."></td>
            <td><input v-model="draft.learning" type="text" class="form-control" placeholder="Learning . . ."></td>
          </tr>
        </tbody>
      </table>
      <div class="d-grid gap-2 mb-5">
        <button class="btn btn-warning fw-semibold" @click="insert">Insert</button>
        <button class="btn btn-secondary fw-semibold" @click="clear">Clear</button>
      </div>
    </template>
  </div>
</template>
