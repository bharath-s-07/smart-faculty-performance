export const COLLEGE_DEPARTMENTS = [
  "English",
  "Tamil",
  "History",
  "Commerce",
  "BBA",
  "BCA",
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Economics",
] as const

export type CollegeDepartment = (typeof COLLEGE_DEPARTMENTS)[number]
