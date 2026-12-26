const en = {
  common: {
    cancel: 'Cancel', create: 'Create', update: 'Update', edit: 'Edit', remove: 'Remove', add: 'Add',
    required: 'This field is required', shortcut: 'Quick submit',
  },
  nav: { home: 'Flashcard', courses: 'Courses', language: 'Language' },
  auth: { signIn: 'Sign in', signOut: 'Sign out', viewOnly: 'view only', error: 'Something went wrong. Please try again.' },
  home: { title: 'Learn languages with flashcards', subtitle: 'Create a course, add your words and practise until they stick.', start: 'Get started' },
  course: {
    title: 'Courses', new: 'New course', open: "Let's go", createTitle: 'Create course', updateTitle: 'Update course',
    name: 'Name', description: 'Description', empty: 'No courses yet', emptyHint: 'Create your first course to start learning.',
    removeTitle: 'Remove "{name}"?', removeHint: 'The course will no longer be available. This cannot be undone.',
  },
  chapter: {
    title: 'Chapters', placeholder: 'New chapter name', updateTitle: 'Update chapter', name: 'Name',
    empty: 'No chapters yet', pick: 'Pick a chapter', pickHint: 'Choose a chapter from the list to see its questions.',
    search: 'Search chapters', searchPlaceholder: 'Search...', results: '{count} result | {count} results', noMatch: 'No chapters match your search',
    moveUp: 'Move up', moveDown: 'Move down',
    removeTitle: 'Remove "{name}"?', removeHint: 'The chapter will no longer be available. This cannot be undone.',
  },
  question: {
    practice: 'Practice', modification: 'Edit', listing: 'List', bulk: 'Bulk add',
    original: 'Original', learning: 'Learning', new: 'New question', empty: 'No questions yet',
    emptyHint: 'Add questions one by one, or paste many at once.',
    bulkLabel: 'Paste columns from a spreadsheet', bulkHint: 'One question per line: original, tab, learning. Works with Excel and',
    bulkMultiHint: 'A question can have several learning words: separate each with a tab, up to {max}. Any of them counts as correct. Try this example:',
    bulkExample: 'cat\tneko\t猫\nto negotiate\t交渉する\tこうしょうする\nhello\tこんにちは',
    copy: 'Copy example', copied: 'Copied',
    addTarget: 'Add word', removeTarget: 'Remove word',
    targetMissing: 'Fill in the original and at least one learning word', targetTooMany: 'At most {max} learning words', targetDuplicate: 'Learning words must not repeat',
    wordForm: 'Word form', wordFormPick: 'Choose a word form', wordFormMissing: 'Choose a word form',
    wordFormAll: 'Apply to all rows', wordFormAllMissing: 'Choose a word form for every row before saving',
    preview: 'Preview', insert: 'Save all', clear: 'Clear',
  },
  wordForm: {
    noun: 'Noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb', pronoun: 'Pronoun', preposition: 'Preposition',
    conjunction: 'Conjunction', interjection: 'Interjection', 'phrasal-verb': 'Phrasal verb', phrase: 'Idiom / phrase',
  },
  practice: {
    reversed: 'Answer in original', loading: 'Loading...', done: 'All done!', correct: 'Correct!', incorrect: 'Not quite',
    answer: 'Answer', placeholder: 'Type your answer', check: 'check', next: 'next', skip: 'skip',
    rule: 'A question is done after {count} correct answers.', times: 'Correct', progress: 'Progress',
    settings: 'Practice settings', matchCount: 'Correct answers needed per word', secondsPerWord: 'Seconds per word',
    range: 'Enter a whole number from {min} to {max}', start: 'Start practice', again: 'Practise again',
    totalTime: 'Total time', timeLeft: 'Seconds left', timeUp: 'Time is up',
    streak: 'Correct answers in a row',
  },
  incorrect: {
    practice: 'Practice incorrect words', loading: 'Loading...', loadFailed: 'Your incorrect words could not be loaded.',
    signIn: 'Sign in to practise the words you get wrong.', empty: 'No incorrect words',
    emptyHint: 'Words you answer correctly less than {percent}% of the time show up here.',
  },
  history: {
    title: 'Practice history', nav: 'History', empty: 'No practices yet', emptyHint: 'Finish a practice and it shows up here.',
    signIn: 'Sign in to keep a history of your practices.', loading: 'Loading...', loadFailed: 'The history could not be loaded.',
    more: 'Load more', details: 'Details', course: 'Course', chapter: 'Chapter', started: 'Started', finished: 'Finished',
    deletedCourse: 'Deleted course', deletedChapter: 'Deleted chapter', incorrectWords: 'Incorrect words',
    unsaved: 'Not saved yet',
  },
  result: {
    word: 'Word', seen: 'Asked', missed: 'Missed', wrongAnswers: 'Wrong answers', noAnswer: '(no answer)',
    settings: '{count} correct per word · {seconds} s per word', reversed: 'answered in original',
    disclaimer: 'These numbers are calculated in your browser and are for reference only.',
    signIn: 'Sign in to save your next practices.', notSaved: 'This practice was finished before you signed in, so it is not saved.',
    saving: 'Saving your result...', saved: 'Result saved.', saveFailed: 'Your result is not saved yet.', retry: 'Try again',
  },
  toast: {
    subject: { course: 'Course', chapter: 'Chapter', question: 'Question', questions: 'Questions', record: 'Practice result' },
    success: { create: '{subject} created', update: '{subject} updated', delete: '{subject} removed', save: '{subject} saved' },
    error: { create: '{subject} could not be created', update: '{subject} could not be updated', delete: '{subject} could not be removed', save: '{subject} could not be saved' },
  },
}

export default en
