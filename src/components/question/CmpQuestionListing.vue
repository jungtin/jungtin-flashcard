<script setup lang="ts">
import { useQuestionStore } from '@/stores/questions'

const questionStore = useQuestionStore()
</script>

<template>
  <div class="text-white mt-3">
    <h2 class="my-3">Questions</h2>
    <table v-if="questionStore.questions.length" class="table table-dark">
      <thead>
        <tr>
          <th>Original</th>
          <th>Learning</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="question in questionStore.questions" :key="question.id">
          <td>{{ question.original }}</td>
          <td>{{ question.learning }}</td>
        </tr>
      </tbody>
    </table>
    <h5 v-else class="lead">There's no question yet !</h5>
  </div>
</template>
