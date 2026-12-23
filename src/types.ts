export type Role = 'Student' | 'Warden' | 'Admin'
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'
export type LaundryStatus = 'Requested' | 'Collected' | 'Processing' | 'Delivered'
export type Meal = 'Breakfast' | 'Lunch' | 'Snacks' | 'Dinner'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  hostel: string
  room: string
}

export interface Hostel {
  id: string
  name: string
  location: string
  capacity: number
}

interface ServiceRequest {
  id: string
  student: string
  room: string
  hostel: string
  createdAt: string
}

export interface Complaint extends ServiceRequest {
  title: string
  category: string
  description: string
  status: ComplaintStatus
  reply: string
  attachment?: string
}

export interface LeaveRequest extends ServiceRequest {
  destination: string
  reason: string
  start: string
  end: string
  status: LeaveStatus
  remarks: string
}

export interface LaundryRequest extends ServiceRequest {
  type: string
  quantity: number
  collection: string
  status: LaundryStatus
}

export interface Notice {
  id: string
  title: string
  body: string
  createdAt: string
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
  createdAt: string
  replies: string[]
}

export interface MenuDay {
  id: string
  meals: Record<Meal, string>
}

export interface HostelData {
  users: User[]
  hostels: Hostel[]
  complaints: Complaint[]
  leaves: LeaveRequest[]
  laundry: LaundryRequest[]
  notices: Notice[]
  events: EventItem[]
  posts: ForumPost[]
  menu: MenuDay[]
}

export type Section = keyof HostelData
export type RecordOf<S extends Section> = HostelData[S][number]

export interface Summary {
  students: number
  hostels: number
  closedPercent: number
}
