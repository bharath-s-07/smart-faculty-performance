// ── KPI Data ──
export const kpiData = {
  admin: [
    { label: "Overall Performance", value: "78.4", icon: "TrendingUp", trend: "+3.2%", trendUp: true },
    { label: "Average Rating", value: "4.2", icon: "Star", trend: "+0.3", trendUp: true },
    { label: "Sentiment Score", value: "82%", icon: "Heart", trend: "+5%", trendUp: true },
    { label: "Total Feedback", value: "1,247", icon: "MessageSquare", trend: "+18%", trendUp: true },
  ],
  faculty: [
    { label: "My Performance", value: "82.1", icon: "TrendingUp", trend: "+7.0", trendUp: true },
    { label: "My Rating", value: "4.5", icon: "Star", trend: "+0.2", trendUp: true },
    { label: "Sentiment Score", value: "88%", icon: "Heart", trend: "+4%", trendUp: true },
    { label: "Feedback Count", value: "64", icon: "MessageSquare", trend: "+12", trendUp: true },
  ],
  student: [
    { label: "Feedback Given", value: "8", icon: "MessageSquare", trend: "+2", trendUp: true },
    { label: "Avg Rating Given", value: "4.1", icon: "Star", trend: "-0.1", trendUp: false },
    { label: "Events Attended", value: "5", icon: "Calendar", trend: "+2", trendUp: true },
    { label: "Active Courses", value: "6", icon: "BookOpen", trend: "0", trendUp: true },
  ],
}

// ── Performance Trend Data (line chart) ──
export const performanceTrend = [
  { semester: "2023 S1", score: 68, teaching: 70, academic: 62, professional: 72 },
  { semester: "2023 S2", score: 71, teaching: 73, academic: 65, professional: 74 },
  { semester: "2024 S1", score: 75, teaching: 78, academic: 68, professional: 78 },
  { semester: "2024 S2", score: 78, teaching: 80, academic: 73, professional: 80 },
  { semester: "2025 S1", score: 80, teaching: 82, academic: 76, professional: 81 },
  { semester: "2025 S2", score: 82, teaching: 85, academic: 78, professional: 83 },
]

// ── Rating Distribution (bar chart) ──
export const ratingDistribution = [
  { rating: "1 Star", count: 12 },
  { rating: "2 Stars", count: 28 },
  { rating: "3 Stars", count: 85 },
  { rating: "4 Stars", count: 210 },
  { rating: "5 Stars", count: 312 },
]

// ── Sentiment Breakdown (pie/donut chart) ──
export const sentimentBreakdown = [
  { name: "Positive", value: 62, fill: "hsl(var(--chart-2))" },
  { name: "Neutral", value: 25, fill: "hsl(var(--chart-3))" },
  { name: "Negative", value: 13, fill: "hsl(var(--chart-5))" },
]

// ── Faculty Profiles ──
export const facultyProfiles = [
  {
    id: "f1",
    name: "Dr. Priya Sharma",
    designation: "Associate Professor",
    department: "Computer Science",
    joinDate: "2018-07-15",
    experience: "7 years",
    avatar: "PS",
    status: "improving" as const,
    currentScore: 82,
    previousScore: 75,
  },
  {
    id: "f2",
    name: "Dr. Amit Patel",
    designation: "Professor",
    department: "Electronics",
    joinDate: "2012-01-10",
    experience: "13 years",
    avatar: "AP",
    status: "stable" as const,
    currentScore: 79,
    previousScore: 78,
  },
  {
    id: "f3",
    name: "Dr. Sunita Desai",
    designation: "Assistant Professor",
    department: "Mathematics",
    joinDate: "2020-08-01",
    experience: "5 years",
    avatar: "SD",
    status: "needs-attention" as const,
    currentScore: 65,
    previousScore: 71,
  },
  {
    id: "f4",
    name: "Dr. Vikram Singh",
    designation: "Professor",
    department: "Mechanical Engineering",
    joinDate: "2010-06-20",
    experience: "15 years",
    avatar: "VS",
    status: "improving" as const,
    currentScore: 88,
    previousScore: 83,
  },
  {
    id: "f5",
    name: "Dr. Meera Nair",
    designation: "Associate Professor",
    department: "Physics",
    joinDate: "2016-01-15",
    experience: "10 years",
    avatar: "MN",
    status: "stable" as const,
    currentScore: 76,
    previousScore: 75,
  },
]

// ── Teaching Performance (table rows) ──
export const teachingPerformance = [
  { subject: "Data Structures", semester: "2025 S2", score: 88, passRate: 92 },
  { subject: "Algorithms", semester: "2025 S2", score: 85, passRate: 89 },
  { subject: "Database Systems", semester: "2025 S1", score: 82, passRate: 87 },
  { subject: "Operating Systems", semester: "2024 S2", score: 79, passRate: 84 },
  { subject: "Computer Networks", semester: "2024 S1", score: 76, passRate: 81 },
]

// ── Feedback Entries ──
export const feedbackEntries = [
  {
    id: "fb1",
    studentName: "Ankit Verma",
    facultyName: "Dr. Priya Sharma",
    facultyId: "f1",
    course: "Data Structures",
    rating: 5,
    comment: "Excellent teaching methodology. Makes complex topics very easy to understand with real-world examples.",
    date: "2025-12-05",
  },
  {
    id: "fb2",
    studentName: "Neha Gupta",
    facultyName: "Dr. Priya Sharma",
    facultyId: "f1",
    course: "Algorithms",
    rating: 4,
    comment: "Very knowledgeable and approachable. Could improve on the pace of lectures sometimes.",
    date: "2025-11-28",
  },
  {
    id: "fb3",
    studentName: "Rahul Joshi",
    facultyName: "Dr. Amit Patel",
    facultyId: "f2",
    course: "Digital Electronics",
    rating: 3,
    comment: "Good subject knowledge but the lectures can be monotonous. More interactive sessions would help.",
    date: "2025-12-02",
  },
  {
    id: "fb4",
    studentName: "Kavita Reddy",
    facultyName: "Dr. Sunita Desai",
    facultyId: "f3",
    course: "Linear Algebra",
    rating: 2,
    comment: "Needs to slow down and explain concepts more clearly. The assignments are too difficult without proper guidance.",
    date: "2025-11-20",
  },
  {
    id: "fb5",
    studentName: "Sanjay Mehta",
    facultyName: "Dr. Vikram Singh",
    facultyId: "f4",
    course: "Thermodynamics",
    rating: 5,
    comment: "One of the best professors. Brings industry experience to the classroom and makes learning engaging.",
    date: "2025-12-08",
  },
  {
    id: "fb6",
    studentName: "Pooja Iyer",
    facultyName: "Dr. Meera Nair",
    facultyId: "f5",
    course: "Quantum Mechanics",
    rating: 4,
    comment: "Clear explanations and well-structured course. The lab sessions are very helpful.",
    date: "2025-12-01",
  },
  {
    id: "fb7",
    studentName: "Ankit Verma",
    facultyName: "Dr. Amit Patel",
    facultyId: "f2",
    course: "VLSI Design",
    rating: 4,
    comment: "Great professor with deep domain knowledge. Assignments are challenging but rewarding.",
    date: "2025-11-15",
  },
  {
    id: "fb8",
    studentName: "Neha Gupta",
    facultyName: "Dr. Vikram Singh",
    facultyId: "f4",
    course: "Machine Design",
    rating: 5,
    comment: "Inspiring lectures with practical demonstrations. Highly recommend this course.",
    date: "2025-12-10",
  },
]

// ── Reports ──
export const reportEntries = [
  { id: "r1", facultyName: "Dr. Priya Sharma", department: "Computer Science", overallScore: 82, trend: "+9.3%", trendUp: true, lastUpdated: "2025-12-10" },
  { id: "r2", facultyName: "Dr. Amit Patel", department: "Electronics", overallScore: 79, trend: "+1.3%", trendUp: true, lastUpdated: "2025-12-09" },
  { id: "r3", facultyName: "Dr. Sunita Desai", department: "Mathematics", overallScore: 65, trend: "-8.5%", trendUp: false, lastUpdated: "2025-12-08" },
  { id: "r4", facultyName: "Dr. Vikram Singh", department: "Mechanical Engineering", overallScore: 88, trend: "+6.0%", trendUp: true, lastUpdated: "2025-12-10" },
  { id: "r5", facultyName: "Dr. Meera Nair", department: "Physics", overallScore: 76, trend: "+1.3%", trendUp: true, lastUpdated: "2025-12-07" },
]

// ── Notifications ──
export const notifications = [
  { id: "n1", title: "New Feedback Received", description: "A student submitted feedback for Data Structures course.", timestamp: "2 hours ago", read: false, type: "info" as const },
  { id: "n2", title: "Document Approved", description: "Your publication document has been approved by the admin.", timestamp: "5 hours ago", read: false, type: "success" as const },
  { id: "n3", title: "Performance Report Ready", description: "Your semester performance report for 2025 S2 is now available.", timestamp: "1 day ago", read: false, type: "info" as const },
  { id: "n4", title: "Academic Event Tomorrow", description: "Workshop on AI in Education starts tomorrow at 10 AM.", timestamp: "1 day ago", read: true, type: "warning" as const },
  { id: "n5", title: "System Maintenance", description: "Scheduled maintenance on Dec 20, 2025 from 2 AM to 6 AM.", timestamp: "2 days ago", read: true, type: "info" as const },
  { id: "n6", title: "New Event Created", description: "Annual Faculty Development Program has been scheduled.", timestamp: "3 days ago", read: true, type: "info" as const },
  { id: "n7", title: "Document Rejected", description: "Your certificate upload was rejected. Please re-upload with proper format.", timestamp: "4 days ago", read: true, type: "destructive" as const },
  { id: "n8", title: "Feedback Reminder", description: "Students are reminded to complete feedback for ongoing courses.", timestamp: "5 days ago", read: true, type: "info" as const },
]

// ── Documents ──
export const documents = [
  { id: "d1", title: "Research Paper - ML in Education", version: "v2.1", category: "Publication", status: "approved" as const, date: "2025-12-01", uploadedBy: "Dr. Priya Sharma" },
  { id: "d2", title: "FDP Certificate - Data Science", version: "v1.0", category: "Certificate", status: "approved" as const, date: "2025-11-20", uploadedBy: "Dr. Priya Sharma" },
  { id: "d3", title: "Conference Paper - IoT Systems", version: "v1.2", category: "Publication", status: "pending" as const, date: "2025-12-08", uploadedBy: "Dr. Amit Patel" },
  { id: "d4", title: "Workshop Report - Cyber Security", version: "v1.0", category: "Project", status: "pending" as const, date: "2025-12-05", uploadedBy: "Dr. Sunita Desai" },
  { id: "d5", title: "Patent Filing - Smart Grid", version: "v3.0", category: "Publication", status: "rejected" as const, date: "2025-11-15", uploadedBy: "Dr. Vikram Singh" },
  { id: "d6", title: "Seminar Presentation - Quantum Computing", version: "v1.0", category: "Certificate", status: "approved" as const, date: "2025-11-28", uploadedBy: "Dr. Meera Nair" },
]

// ── Academic Events ──
export const academicEvents = [
  { id: "e1", title: "Workshop on AI in Education", description: "A hands-on workshop exploring how AI tools can enhance teaching methodologies and student engagement.", date: "2025-12-20", time: "10:00 AM", department: "Computer Science", targetRoles: ["faculty", "student"], registered: false },
  { id: "e2", title: "Annual Faculty Development Program", description: "Three-day intensive program covering latest pedagogical techniques and research methodologies.", date: "2026-01-10", time: "9:00 AM", department: "All Departments", targetRoles: ["faculty"], registered: true },
  { id: "e3", title: "National Conference on Engineering", description: "Multidisciplinary conference featuring keynote speakers, paper presentations, and poster sessions.", date: "2026-01-25", time: "9:30 AM", department: "All Departments", targetRoles: ["faculty", "student"], registered: false },
  { id: "e4", title: "Industry-Academia Collaboration Meet", description: "Networking event connecting faculty with industry professionals for potential research collaborations.", date: "2026-02-05", time: "2:00 PM", department: "All Departments", targetRoles: ["faculty"], registered: false },
  { id: "e5", title: "Student Research Symposium", description: "Platform for students to present their research work and receive feedback from faculty panel.", date: "2026-02-15", time: "11:00 AM", department: "All Departments", targetRoles: ["faculty", "student"], registered: true },
]

// ── Quick stats for admin dashboard ──
export const adminQuickStats = {
  totalFaculty: 48,
  totalEvents: 12,
  pendingDocs: 5,
}
