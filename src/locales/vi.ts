import type en from '@/locales/en'

/* typeof en: a missing or extra key is a type error */
const vi: typeof en = {
  common: {
    cancel: 'Hủy', create: 'Tạo', update: 'Cập nhật', edit: 'Sửa', remove: 'Xóa', add: 'Thêm',
    required: 'Không được để trống', shortcut: 'Lưu nhanh',
  },
  nav: { home: 'Flashcard', courses: 'Khóa học', language: 'Ngôn ngữ' },
  auth: { signIn: 'Đăng nhập', signOut: 'Đăng xuất', viewOnly: 'chỉ xem', error: 'Có lỗi xảy ra. Vui lòng thử lại.' },
  home: { title: 'Học ngôn ngữ bằng flashcard', subtitle: 'Tạo khóa học, thêm từ vựng và luyện tập đến khi thuộc.', start: 'Bắt đầu' },
  course: {
    title: 'Khóa học', new: 'Khóa học mới', open: 'Vào học', createTitle: 'Tạo khóa học', updateTitle: 'Cập nhật khóa học',
    name: 'Tên', description: 'Mô tả', empty: 'Chưa có khóa học', emptyHint: 'Tạo khóa học đầu tiên để bắt đầu.',
    removeTitle: 'Xóa "{name}"?', removeHint: 'Bạn sẽ không mở lại được khóa học này. Không thể hoàn tác.', changeCover: 'Đổi hình',
  },
  chapter: {
    title: 'Chương', placeholder: 'Tên chương mới', updateTitle: 'Cập nhật chương', name: 'Tên',
    empty: 'Chưa có chương', pick: 'Chọn một chương', pickHint: 'Chọn chương trong danh sách để xem câu hỏi.',
    search: 'Tìm chương', searchPlaceholder: 'Tìm kiếm...', results: '{count} kết quả', noMatch: 'Không có chương nào khớp',
    practised: 'Đã luyện {count} lần',
    moveUp: 'Chuyển lên', moveDown: 'Chuyển xuống',
    moveToCourse: 'Chuyển sang khóa khác', moveTitle: 'Chuyển "{name}"', moveHint: 'Chương sẽ nằm ở cuối khóa học bạn chọn.',
    moveCourse: 'Khóa học', moveCoursePick: 'Chọn khóa học', moveNoCourse: 'Chưa có khóa học nào khác.', move: 'Chuyển',
    moving: 'Đang chuyển... Đừng đóng trang này.',
    removeTitle: 'Xóa "{name}"?', removeHint: 'Bạn sẽ không mở lại được chương này. Không thể hoàn tác.',
  },
  question: {
    practice: 'Luyện tập', modification: 'Chỉnh sửa', listing: 'Danh sách', bulk: 'Thêm nhiều',
    original: 'Từ gốc', learning: 'Từ đang học', new: 'Câu hỏi mới', empty: 'Chưa có câu hỏi',
    emptyHint: 'Thêm từng câu, hoặc dán nhiều câu cùng lúc.',
    bulkLabel: 'Dán các cột từ bảng tính', bulkHint: 'Mỗi dòng một câu: cột A là từ gốc, cột B đến F là từ đang học, cột G là câu ví dụ (không bắt buộc). Dùng được với Excel và',
    bulkMultiHint: 'Một câu có thể có nhiều từ đang học: mỗi từ cách nhau bằng một tab, tối đa {max} từ. Trả lời đúng một từ bất kỳ là được. Thử với ví dụ này:',
    bulkExample: 'đàm phán\tnegotiate\tbargain\nmua\tbuy\tpurchase\tacquire\nmèo\tcat\t\t\t\t\tMy cat sleeps all day.',
    copy: 'Sao chép ví dụ', copied: 'Đã sao chép',
    addTarget: 'Thêm từ', removeTarget: 'Bỏ từ',
    targetMissing: 'Cần có từ gốc và ít nhất một từ đang học', targetTooMany: 'Tối đa {max} từ đang học', targetDuplicate: 'Các từ đang học không được trùng nhau',
    wordForm: 'Loại từ', wordFormPick: 'Chọn loại từ', wordFormMissing: 'Hãy chọn loại từ',
    wordFormAll: 'Áp dụng cho mọi dòng', wordFormAllMissing: 'Chọn loại từ cho mọi dòng trước khi lưu',
    phrase: 'Câu ví dụ', extraColumns: 'Không được có nội dung sau cột G: {text}', dropExtra: 'Bỏ cột thừa',
    preview: 'Xem trước', insert: 'Lưu tất cả', clear: 'Xóa hết',
  },
  wordForm: {
    noun: 'Danh từ', verb: 'Động từ', adjective: 'Tính từ', adverb: 'Trạng từ', pronoun: 'Đại từ', preposition: 'Giới từ',
    conjunction: 'Liên từ', interjection: 'Thán từ', 'phrasal-verb': 'Cụm động từ', phrase: 'Thành ngữ / cụm từ',
  },
  practice: {
    reversed: 'Trả lời bằng từ gốc', loading: 'Đang tải...', done: 'Hoàn thành!', correct: 'Chính xác!', incorrect: 'Chưa đúng',
    answer: 'Đáp án', placeholder: 'Nhập câu trả lời', check: 'kiểm tra', next: 'tiếp', skip: 'bỏ qua',
    rule: 'Một câu hoàn thành sau {count} lần trả lời đúng.', times: 'Số lần đúng', progress: 'Tiến độ',
    settings: 'Cài đặt luyện tập', matchCount: 'Số lần đúng cần cho mỗi từ', secondsPerWord: 'Số giây cho mỗi từ',
    range: 'Nhập số nguyên từ {min} đến {max}', start: 'Bắt đầu luyện tập', again: 'Luyện lại',
    totalTime: 'Tổng thời gian', timeLeft: 'Số giây còn lại', timeUp: 'Hết giờ',
    streak: 'Số câu đúng liên tiếp', onlyFavorites: 'Chỉ từ yêu thích ({count})',
  },
  incorrect: {
    practice: 'Luyện từ hay sai', loading: 'Đang tải...', loadFailed: 'Không tải được các từ hay sai.',
    signIn: 'Đăng nhập để luyện các từ bạn hay sai.', empty: 'Không có từ hay sai',
    emptyHint: 'Những từ bạn trả lời đúng dưới {percent}% sẽ hiện ở đây.',
  },
  history: {
    title: 'Lịch sử luyện tập', nav: 'Lịch sử', empty: 'Chưa có lần luyện tập nào', emptyHint: 'Hoàn thành một lần luyện tập, kết quả sẽ hiện ở đây.',
    signIn: 'Đăng nhập để lưu lịch sử luyện tập.', loading: 'Đang tải...', loadFailed: 'Không tải được lịch sử.',
    more: 'Tải thêm', details: 'Chi tiết', course: 'Khóa học', chapter: 'Chương', started: 'Bắt đầu', finished: 'Kết thúc',
    deletedCourse: 'Khóa học đã xóa', deletedChapter: 'Chương đã xóa', incorrectWords: 'Từ hay sai',
    favorites: 'Từ yêu thích',
    unsaved: 'Chưa lưu được',
  },
  result: {
    word: 'Từ', seen: 'Số lần hỏi', missed: 'Số lần sai', wrongAnswers: 'Câu trả lời sai', noAnswer: '(bỏ trống)',
    settings: '{count} lần đúng mỗi từ · {seconds} giây mỗi từ', reversed: 'trả lời bằng từ gốc',
    disclaimer: 'Số liệu được tính trên trình duyệt của bạn, chỉ để tham khảo.',
    signIn: 'Đăng nhập để lưu các lần luyện tập tiếp theo.', notSaved: 'Lần luyện tập này hoàn thành trước khi bạn đăng nhập nên không được lưu.',
    saving: 'Đang lưu kết quả...', saved: 'Đã lưu kết quả.', saveFailed: 'Kết quả chưa được lưu.', retry: 'Thử lại',
  },
  favorite: {
    nav: 'Yêu thích', title: 'Từ yêu thích', star: 'Yêu thích: {word}', loading: 'Đang tải...',
    loadFailed: 'Không tải được các từ yêu thích.', signIn: 'Đăng nhập để lưu từ yêu thích.',
    empty: 'Chưa có từ yêu thích', emptyHint: 'Bấm ngôi sao bên cạnh một từ, từ đó sẽ hiện ở đây.',
    course: 'Khóa học', allCourses: 'Tất cả khóa học', selectAll: 'Chọn tất cả', practice: 'Luyện tập ({count})',
    back: 'Về danh sách từ yêu thích', practiceCourse: 'Luyện từ yêu thích',
    emptyCourse: 'Khóa học này chưa có từ yêu thích nào',
  },
  toast: {
    subject: { course: 'khóa học', chapter: 'chương', question: 'câu hỏi', questions: 'các câu hỏi', record: 'kết quả luyện tập', favorite: 'từ yêu thích' },
    success: { create: 'Đã tạo {subject}', update: 'Đã cập nhật {subject}', delete: 'Đã xóa {subject}', save: 'Đã lưu {subject}', move: 'Đã chuyển {subject}' },
    error: { create: 'Không tạo được {subject}', update: 'Không cập nhật được {subject}', delete: 'Không xóa được {subject}', save: 'Không lưu được {subject}', move: 'Không chuyển được {subject}' },
  },
}

export default vi
