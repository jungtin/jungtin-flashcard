import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress'

import ViewCourse from '@/components/course/ViewCourse.vue'
import ViewCourseDetail from '@/components/course/ViewCourseDetail.vue'
import CmpCourseFavorites from '@/components/favorite/CmpCourseFavorites.vue'
import CmpFavoritePractice from '@/components/favorite/CmpFavoritePractice.vue'
import ViewFavorites from '@/components/favorite/ViewFavorites.vue'
import ViewHistory from '@/components/practice/ViewHistory.vue'
import ViewQuestion from '@/components/question/ViewQuestion.vue'
import CmpQuestionListing from '@/components/question/CmpQuestionListing.vue'
import CmpQuestionModification from '@/components/question/CmpQuestionModification.vue'
import CmpQuestionAddBulk from '@/components/question/CmpQuestionAddBulk.vue'
import CmpQuestionPractice from '@/components/question/CmpQuestionPractice.vue'
import CmpIncorrectPractice from '@/components/practice/CmpIncorrectPractice.vue'

const routes = [
  { name: 'home', path: '/', redirect: { name: 'courses' } },
  { name: 'courses', path: '/courses', component: ViewCourse },
  { name: 'history', path: '/history', component: ViewHistory },
  {
    name: 'favorites',
    path: '/favorites',
    component: ViewFavorites,
    /* a child, so that the selection is still there after going back to the list */
    children: [{ name: 'favorites-practice', path: 'practice', component: CmpFavoritePractice }],
  },
  {
    name: 'course-detail',
    path: '/courses/:courseId',
    component: ViewCourseDetail,
    props: true,
    children: [
      { name: 'incorrect-words', path: 'incorrect-words', component: CmpIncorrectPractice, props: true },
      {
        name: 'course-favorites',
        path: 'favorites',
        component: CmpCourseFavorites,
        props: true,
        /* a child, so that the selection is still there after going back to the list */
        children: [{ name: 'course-favorites-practice', path: 'practice', component: CmpFavoritePractice }],
      },
      {
        name: 'chapter-detail',
        path: 'chapters/:chapterId',
        component: ViewQuestion,
        props: true,
        redirect: { name: 'question-listing' },
        children: [
          { name: 'question-listing', path: 'listing', component: CmpQuestionListing, props: true },
          { name: 'question-modification', path: 'modification', component: CmpQuestionModification },
          { name: 'question-add-bulk', path: 'add-bulk', component: CmpQuestionAddBulk },
          { name: 'question-practice', path: 'practice', component: CmpQuestionPractice, props: true },
        ],
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(() => {
  NProgress.start()
})
router.afterEach(() => {
  NProgress.done()
})

export default router
