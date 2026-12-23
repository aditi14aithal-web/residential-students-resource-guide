export type Role = 'Student' | 'Warden' | 'Admin'
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'
export type LaundryStatus = 'Requested' | 'Collected' | 'Processing' | 'Delivered'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  hostel: string
  room: string
  initials: string
}

export interface Complaint {
  id: string
  title: string
  category: string
  description: string
  student: string
  room: string
  hostel: string
  status: ComplaintStatus
  reply: string
  date: string
  attachment?: string
}

export interface LeaveRequest {
  id: string
  student: string
  room: string
  hostel: string
  destination: string
  reason: string
  start: string
  end: string
  status: LeaveStatus
  remarks: string
}

export interface LaundryRequest {
  id: string
  student: string
  type: string
  quantity: number
  collection: string
  status: LaundryStatus
}

export interface Notice {
  id: string
  title: string
  body: string
  date: string
  urgent: boolean
}

export interface EventItem {
  id: string
  title: string
  date: string
  time: string
  location: string
  description: string
}

export interface ForumPost {
  id: string
  author: string
  category: string
  title: string
  body: string
  comments: number
  date: string
  replies?: string[]
}
