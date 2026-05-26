const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' }
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('padhasathi_token')
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

const handleResponse = async (res) => {
  if (res.status === 401) {
    const data = await res.json()
    // Only redirect to home if this is a session expiry (not a login attempt failure)
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      localStorage.removeItem('padhasathi_token')
      localStorage.removeItem('padhasathi_user')
      window.location.href = '/'
    }
    throw new Error(data.detail || 'Invalid credentials')
  }
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Something went wrong')
  return data
}

export const api = {
  // ── Auth ──
  login: async (email, password, role) => {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.detail || 'Invalid email or password')
    return data
  },

  getMe: () => fetch(`${BASE_URL}/api/auth/me`, { headers: getHeaders() }).then(handleResponse),

  // ── Admin ──
  getAdminStats: () => fetch(`${BASE_URL}/api/admin/stats`, { headers: getHeaders() }).then(handleResponse),

  // Schools
  getSchools: () => fetch(`${BASE_URL}/api/admin/schools`, { headers: getHeaders() }).then(handleResponse),
  createSchool: (data) => fetch(`${BASE_URL}/api/admin/schools`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  updateSchool: (id, data) => fetch(`${BASE_URL}/api/admin/schools/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteSchool: (id) => fetch(`${BASE_URL}/api/admin/schools/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Sections
  getSections: (schoolId, grade) => {
    let url = `${BASE_URL}/api/admin/sections`
    const params = []
    if (schoolId) params.push(`school_id=${schoolId}`)
    if (grade) params.push(`grade=${grade}`)
    if (params.length) url += '?' + params.join('&')
    return fetch(url, { headers: getHeaders() }).then(handleResponse)
  },
  createSection: (data) => fetch(`${BASE_URL}/api/admin/sections`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteSection: (id) => fetch(`${BASE_URL}/api/admin/sections/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Users
  getUsers: (filters = {}) => {
    let url = `${BASE_URL}/api/admin/users`
    const params = Object.entries(filters).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`)
    if (params.length) url += '?' + params.join('&')
    return fetch(url, { headers: getHeaders() }).then(handleResponse)
  },
  createUser: (data) => fetch(`${BASE_URL}/api/admin/users`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  updateUser: (id, data) => fetch(`${BASE_URL}/api/admin/users/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteUser: (id) => fetch(`${BASE_URL}/api/admin/users/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // ── Student ──
  getDashboard: () => fetch(`${BASE_URL}/api/student/dashboard`, { headers: getHeaders() }).then(handleResponse),
  getFeed: () => fetch(`${BASE_URL}/api/student/feed`, { headers: getHeaders() }).then(handleResponse),
  markConceptViewed: (uploadId) => fetch(`${BASE_URL}/api/student/concept/${uploadId}/viewed`, { method: 'POST', headers: getHeaders() }).then(handleResponse),
  getTodayQuestions: () => fetch(`${BASE_URL}/api/student/questions/today`, { headers: getHeaders() }).then(handleResponse),
  submitAnswer: (questionId, selectedAnswer) =>
    fetch(`${BASE_URL}/api/student/question/${questionId}/complete`, {
      method: 'POST', headers: getHeaders(), body: JSON.stringify({ selected_answer: selectedAnswer }),
    }).then(handleResponse),
  getQuiz: (subject) => fetch(`${BASE_URL}/api/student/quiz/${subject}`, { headers: getHeaders() }).then(handleResponse),
  submitQuiz: (answers) => fetch(`${BASE_URL}/api/student/quiz/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ answers }) }).then(handleResponse),
  getProgress: () => fetch(`${BASE_URL}/api/student/progress`, { headers: getHeaders() }).then(handleResponse),
  getLeaderboard: () => fetch(`${BASE_URL}/api/student/leaderboard`, { headers: getHeaders() }).then(handleResponse),

  // ── Leader ──
  uploadNotes: (data) => fetch(`${BASE_URL}/api/leader/upload`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getUploadHistory: () => fetch(`${BASE_URL}/api/leader/uploads`, { headers: getHeaders() }).then(handleResponse),
  getLeaderStats: () => fetch(`${BASE_URL}/api/leader/stats`, { headers: getHeaders() }).then(handleResponse),

  // ── Teacher ──
  getTeacherMe: () => fetch(`${BASE_URL}/api/teacher/me`, { headers: getHeaders() }).then(handleResponse),
  getTeacherOverview: () => fetch(`${BASE_URL}/api/teacher/overview`, { headers: getHeaders() }).then(handleResponse),
  getTeacherSections: () => fetch(`${BASE_URL}/api/teacher/sections`, { headers: getHeaders() }).then(handleResponse),
  getSectionStudents: (sectionId) => fetch(`${BASE_URL}/api/teacher/section/${sectionId}/students`, { headers: getHeaders() }).then(handleResponse),
  getSectionLectures: (sectionId) => fetch(`${BASE_URL}/api/teacher/section/${sectionId}/lectures`, { headers: getHeaders() }).then(handleResponse),
  getStudentDetail: (studentId) => fetch(`${BASE_URL}/api/teacher/student/${studentId}/detail`, { headers: getHeaders() }).then(handleResponse),

  // ── Doubts ──
  askDoubt: (uploadId, doubtText) =>
    fetch(`${BASE_URL}/api/doubts/ask`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ upload_id: uploadId, doubt_text: doubtText }) }).then(handleResponse),
  getDoubts: (uploadId) =>
    fetch(`${BASE_URL}/api/doubts/${uploadId}`, { headers: getHeaders() }).then(handleResponse),
  answerDoubt: (doubtId, answerText) =>
    fetch(`${BASE_URL}/api/doubts/${doubtId}/answer`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ answer_text: answerText }) }).then(handleResponse),
  upvoteAnswer: (answerId) =>
    fetch(`${BASE_URL}/api/doubts/answers/${answerId}/upvote`, { method: 'POST', headers: getHeaders() }).then(handleResponse),
  resolveDoubt: (doubtId) =>
    fetch(`${BASE_URL}/api/doubts/${doubtId}/resolve`, { method: 'POST', headers: getHeaders() }).then(handleResponse),
  getDoubtLeaderboard: (period = 'monthly') =>
    fetch(`${BASE_URL}/api/doubts/stats/leaderboard?period=${period}`, { headers: getHeaders() }).then(handleResponse),
  getMyDoubtStats: () =>
    fetch(`${BASE_URL}/api/doubts/stats/my-stats`, { headers: getHeaders() }).then(handleResponse),
  getDoubtNotifications: () =>
    fetch(`${BASE_URL}/api/doubts/notifications/count`, { headers: getHeaders() }).then(handleResponse),

  // ── Teacher Doubts ──
  getTeacherDoubts: (sectionId, subject, resolved) => {
    let url = `${BASE_URL}/api/teacher/doubts/${sectionId}`
    const params = []
    if (subject) params.push(`subject=${subject}`)
    if (resolved !== undefined && resolved !== null) params.push(`resolved=${resolved}`)
    if (params.length) url += '?' + params.join('&')
    return fetch(url, { headers: getHeaders() }).then(handleResponse)
  },
  verifyAnswer: (answerId) =>
    fetch(`${BASE_URL}/api/teacher/doubts/answers/${answerId}/verify`, { method: 'POST', headers: getHeaders() }).then(handleResponse),
  getTeacherDoubtStats: () =>
    fetch(`${BASE_URL}/api/teacher/doubts/overview/stats`, { headers: getHeaders() }).then(handleResponse),

  // ── Admin Doubts ──
  getMonthlyWinner: () =>
    fetch(`${BASE_URL}/api/admin/doubts/monthly-winner`, { headers: getHeaders() }).then(handleResponse),
  awardBadge: (studentId, badgeName, badgeDescription, month) =>
    fetch(`${BASE_URL}/api/admin/doubts/award-badge`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ student_id: studentId, badge_name: badgeName, badge_description: badgeDescription, month }) }).then(handleResponse),
}
