<script setup lang="ts">
import { reactive, ref } from 'vue'
import UIQuestionItem from '@/components/question/UIQuestionItem.vue'
import { useQuestionStore } from '@/stores/questions'

const questionStore = useQuestionStore()
const showForm = ref(false)
const form = reactive({ original: '', learning: '' })

async function submit() {
  const original = form.original.trim()
  const learning = form.learning.trim()
  if (!original || !learning) return

  if (await questionStore.create({ original, learning })) {
    Object.assign(form, { original: '', learning: '' })
  }
}
</script>

<template>
  <div class="text-white mt-3">
    <div class="d-flex justify-content-between my-3">
      <h2>Questions</h2>
      <button class="btn btn-success ms-3" @click="showForm = !showForm">Add new Question</button>
    </div>
    <form v-show="showForm" class="row g-2 mb-3" @submit.prevent="submit">
      <div class="col">
        <input v-model="form.original" type="text" class="form-control" placeholder="Original . . .">
      </div>
      <div class="col">
        <input v-model="form.learning" type="text" class="form-control" placeholder="Learning . . .">
      </div>
      <div class="col-auto">
        <button class="btn btn-success">Submit</button>
      </div>
    </form>
    <table v-if="questionStore.questions.length" class="table table-dark">
      <thead>
        <tr>
          <th>Original</th>
          <th>Learning</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <UIQuestionItem
          v-for="question in questionStore.questions"
          :key="question.id"
          :question="question"
          @update="questionStore.update(question.id, $event)"
          @remove="questionStore.remove(question.id)"
        />
      </tbody>
    </table>
    <h5 v-else class="lead">There's no question yet !</h5>
  </div>
</template>
