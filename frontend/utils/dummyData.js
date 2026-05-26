const studentNames = [
  'Anisha Gurung', 'Rahul Sharma', 'Priya Thapa', 'Rohan Karki',
  'Sita Rai', 'Bibek Shrestha', 'Nisha Tamang', 'Anil Basnet',
  'Pooja Adhikari', 'Suraj Pandey', 'Kritika Bhandari', 'Dipesh Maharjan',
  'Manisha Lama', 'Sandip Oli', 'Roshani Poudel', 'Bikash Yadav',
  'Samiksha Joshi', 'Prakash Magar', 'Sunita Chaudhary', 'Nabin Subedi',
  'Aakriti Regmi', 'Suman Ghimire', 'Puja Khadka', 'Rajesh Tiwari',
  'Deepika Sapkota', 'Niraj Dhakal', 'Smriti Aryal', 'Binod Chhetri',
  'Anjali Parajuli', 'Kiran Giri', 'Shristi Koirala', 'Prabhat Dahal',
  'Alisha Neupane', 'Santosh Limbu', 'Rekha Shahi', 'Dipak Rijal',
  'Sarita Gautam', 'Rajan Bhattarai', 'Kabita Hamal', 'Manoj Budhathoki'
]

function getRandomRecentDate() {
  const days = Math.floor(Math.random() * 7)
  const d = new Date(); d.setDate(d.getDate() - days)
  return d.toISOString().split('T')[0]
}

export function generateStudentData(count = 40) {
  return Array.from({ length: count }, (_, i) => {
    const accuracy = Math.floor(Math.random() * 55) + 40
    const streak = Math.floor(Math.random() * 25)
    const attempted = Math.floor(Math.random() * 60) + 20
    return {
      student_id: i + 1, full_name: studentNames[i % studentNames.length],
      total_questions_attempted: attempted, total_correct: Math.floor(attempted * accuracy / 100),
      accuracy, current_streak: streak, last_active: getRandomRecentDate(),
      weekly_score: Math.floor(Math.random() * 300) + 50,
      lectures_completed: Math.floor(Math.random() * 12) + 1,
      performance_trend: ['improving', 'improving', 'stable', 'declining'][Math.floor(Math.random() * 4)],
    }
  })
}

export function generateSectionData(sections) {
  return sections.map((s, i) => ({
    section_id: i + 1, section_name: s.name || `Grade 11 — ${String.fromCharCode(65 + i)}`,
    grade: s.grade || '11', stream: s.stream || 'bio', school_name: s.school || 'Demo School',
    student_count: Math.floor(Math.random() * 15) + 30,
    avg_accuracy: Math.floor(Math.random() * 30) + 55,
    avg_streak: Math.floor(Math.random() * 10) + 2,
    active_today: Math.floor(Math.random() * 25) + 10,
    completion_rate: Math.floor(Math.random() * 40) + 50,
    top_student: { name: studentNames[Math.floor(Math.random() * 10)], accuracy: Math.floor(Math.random() * 15) + 85 },
  }))
}

export function generateLectureData() {
  const chapters = [
    { chapter: 'Kinematics', lectures: ['Displacement & Velocity', 'Equations of Motion', 'Projectile Motion'] },
    { chapter: "Newton's Laws", lectures: ['First & Second Law', 'Third Law & Friction', 'Circular Motion'] },
    { chapter: 'Work & Energy', lectures: ['Work Done', 'Energy Conservation'] },
    { chapter: 'Gravitation', lectures: ["Newton's Law of Gravitation", 'Satellites & Escape Velocity'] },
    { chapter: 'Waves', lectures: ['Wave Equation', 'Doppler Effect'] },
  ]
  const result = []
  chapters.forEach(ch => ch.lectures.forEach((lec, i) => {
    result.push({
      chapter_name: ch.chapter, lecture_title: `Lecture ${i + 1} — ${lec}`, lecture_number: i + 1,
      section_avg_accuracy: Math.floor(Math.random() * 35) + 50,
      completion_rate: Math.floor(Math.random() * 40) + 50,
      total_students: 40, completed_count: Math.floor(Math.random() * 30) + 10,
      upload_date: getRandomRecentDate(), questions_count: Math.floor(Math.random() * 4) + 6,
    })
  }))
  return result
}

export function generateOverviewData(subject, sectionCount) {
  const totalStudents = sectionCount * (Math.floor(Math.random() * 10) + 32)
  return {
    subject, total_students: totalStudents, total_sections: sectionCount,
    avg_accuracy: Math.floor(Math.random() * 25) + 55,
    avg_streak: Math.floor(Math.random() * 8) + 4,
    active_today: Math.floor(totalStudents * 0.75),
    questions_practiced_week: Math.floor(Math.random() * 1500) + 800,
    top_performer: { name: 'Anisha Gurung', accuracy: 94, streak: 18 },
    needs_attention: [
      { name: 'Bibek Shrestha', accuracy: 38, streak: 0, last_active: getRandomRecentDate(), section: 'Grade 11-B' },
      { name: 'Nisha Tamang', accuracy: 42, streak: 1, last_active: getRandomRecentDate(), section: 'Grade 12-A' },
      { name: 'Anil Basnet', accuracy: 35, streak: 0, last_active: getRandomRecentDate(), section: 'Grade 11-A' },
    ],
  }
}
