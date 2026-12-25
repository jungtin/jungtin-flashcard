<script setup lang="ts">
import { toRef } from 'vue'
import { usePractice } from '@/composables/use-practice'
import { useQuestionStore } from '@/stores/questions'

const questionStore = useQuestionStore()
const { answer, card, isCorrect, maxStack, next, remaining, reversed, submit } = usePractice(
  toRef(() => questionStore.questions),
)
</script>

<template>
  <div class="text-white mt-3">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Practice</h2>
      <div class="form-check form-switch">
        <input id="switch" v-model="reversed" type="checkbox" class="form-check-input">
        <label class="form-check-label" for="switch">Answer in Original</label>
      </div>
    </div>

    <div id="flashcard" :class="{ notify: isCorrect !== null }">
      <p v-if="!questionStore.loaded" class="lead">Loading...</p>
      <p v-else-if="!card" class="lead">{{ questionStore.questions.length ? 'All done!' : 'There\'s no question yet !' }}</p>
      <h1 v-else-if="isCorrect === null">{{ card.question }}</h1>
      <template v-else>
        <h1 :class="isCorrect ? 'notify-title-correct' : 'notify-title-incorrect'">
          {{ isCorrect ? "Good Job ! You've answered it right" : 'Oops! Wrong answer !' }}
        </h1>
        <h5 class="lead">Answer : <b>{{ card.answer }}</b></h5>
        <hr>
        <small class="text-muted">*Hit enter to continue</small>
      </template>
    </div>
    <small class="form-text text-white">Question will be done (*remove) after {{ maxStack }} times correct</small>
    <div class="my-3">
      <input
        v-model="answer"
        class="form-control"
        type="text"
        placeholder="Answer here..."
        @keydown.enter.exact="submit"
        @keydown.esc.exact="next"
      >
      <small class="form-text text-white">Use Esc key to Skip the Question</small>
    </div>
    <table v-if="remaining.length" class="table table-dark">
      <thead>
        <tr>
          <th>Question</th>
          <th>Correct Times</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="question in remaining" :key="question.id">
          <td>{{ reversed ? question.learning : question.original }}</td>
          <td>{{ question.answeredNumber }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
#flashcard {
    border-radius: 10px;
    height: 350px;
    width: 100%;
    background: white;
    color: black;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 45px;
}

.notify {
    flex-direction: column;
    /* align-items: baseline!important; */
}

.notify-title-correct {
    color: rgba(38, 166, 154, 1.0);
}

.notify-title-incorrect {
    color: #dc3545;
}
</style>
