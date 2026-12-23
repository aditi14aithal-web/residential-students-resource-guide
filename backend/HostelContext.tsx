import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { demoUsers, seedComplaints, seedEvents, seedLaundry, seedLeaves, seedNotices, seedPosts, weeklyMenu } from '../data/mockData'
import { getServerState, putServerState } from '../data/api'
import type { Complaint, EventItem, ForumPost, LaundryRequest, LeaveRequest, Notice, User } from '../types'

interface HostelState {
  user: User | null
  complaints: Complaint[]
  leaves: LeaveRequest[]
  laundry: LaundryRequest[]
  notices: Notice[]
  events: EventItem[]
  posts: ForumPost[]
  menu: typeof weeklyMenu
  updateMenu: (day: string, meal: string, value: string) => void
  login: (email: string, role: User['role']) => void
  logout: () => void
  addComplaint: (item: Complaint) => void
  updateComplaint: (id: string, status: Complaint['status'], reply: string) => void
  addLeave: (item: LeaveRequest) => void
  updateLeave: (id: string, status: LeaveRequest['status'], remarks: string) => void
  addLaundry: (item: LaundryRequest) => void
  updateLaundry: (id: string, status: LaundryRequest['status']) => void
  addNotice: (item: Notice) => void
  deleteNotice: (id: string) => void
  addEvent: (item: EventItem) => void
  deleteEvent: (id: string) => void
  addPost: (item: ForumPost) => void
  addReply: (id: string, reply: string) => void
}

const readStored = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}

const HostelContext = createContext<HostelState | null>(null)

export function HostelProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStored<User | null>('haven-user', null))
  // CHANGED: users now come from the server database instead of being fixed
  const [users, setUsers] = useState<User[]>(demoUsers)
  const [complaints, setComplaints] = useState(() => readStored('haven-complaints', seedComplaints))
  const [leaves, setLeaves] = useState(() => readStored('haven-leaves', seedLeaves))
  const [laundry, setLaundry] = useState(() => readStored('haven-laundry', seedLaundry))
  const [notices, setNotices] = useState(() => readStored('haven-notices', seedNotices))
  const [events, setEvents] = useState(() => readStored('haven-events', seedEvents))
  const [posts, setPosts] = useState(() => readStored('haven-posts', seedPosts))
  const [menu, setMenu] = useState(() => readStored('haven-menu', weeklyMenu))

  useEffect(() => {
    const fallback = {
      users: demoUsers,
      complaints: seedComplaints,
      leaves: seedLeaves,
      laundry: seedLaundry,
      notices: seedNotices,
      events: seedEvents,
      posts: seedPosts,
      menu: weeklyMenu,
    }

    void getServerState<typeof fallback>().then((saved) => {
      if (saved) {
        setUsers(saved.users ?? demoUsers) // CHANGED: load users from the server
        setComplaints(saved.complaints ?? seedComplaints)
        setLeaves(saved.leaves ?? seedLeaves)
        setLaundry(saved.laundry ?? seedLaundry)
        setNotices(saved.notices ?? seedNotices)
        setEvents(saved.events ?? seedEvents)
        setPosts(saved.posts ?? seedPosts)
        setMenu(saved.menu ?? weeklyMenu)
      } else {
        void putServerState(fallback).catch((error) => console.error('Unable to seed the server database.', error))
      }
    }).catch((error) => console.error('Unable to load the server database.', error))
  }, [])

  const persist = <T,>(key: string, value: T, setter: (value: T) => void) => {
    setter(value)
    localStorage.setItem(key, JSON.stringify(value))

    const field = key.replace('haven-', '') as 'complaints' | 'leaves' | 'laundry' | 'notices' | 'events' | 'posts' | 'menu'
    const state = {
      users, // CHANGED: was "users: demoUsers", which would have wiped the fake residents on every save
      complaints,
      leaves,
      laundry,
      notices,
      events,
      posts,
      menu,
      [field]: value,
    }
    void putServerState(state).catch((error) => console.error('Unable to save to the server database.', error))
  }

  const value = useMemo<HostelState>(() => ({
    user,
    complaints,
    leaves,
    laundry,
    notices,
    events,
    posts,
    menu,
    updateMenu: (day, meal, value) => {
      const updated = menu.map((item) => item.day === day ? { ...item, meals: { ...item.meals, [meal]: value } } : item)
      persist('haven-menu', updated, setMenu)
    },
    login: (email, role) => {
      const account = users.find((item) => item.email === email && item.role === role) // CHANGED: search all users from the database
      if (!account) throw new Error('That demo account does not match the selected role.')
      setUser(account)
      localStorage.setItem('haven-user', JSON.stringify(account))
    },
    logout: () => {
      setUser(null)
      localStorage.removeItem('haven-user')
    },
    addComplaint: (item) => persist('haven-complaints', [item, ...complaints], setComplaints),
    updateComplaint: (id, status, reply) => persist('haven-complaints', complaints.map((item) => item.id === id ? { ...item, status, reply } : item), setComplaints),
    addLeave: (item) => persist('haven-leaves', [item, ...leaves], setLeaves),
    updateLeave: (id, status, remarks) => persist('haven-leaves', leaves.map((item) => item.id === id ? { ...item, status, remarks } : item), setLeaves),
    addLaundry: (item) => persist('haven-laundry', [item, ...laundry], setLaundry),
    updateLaundry: (id, status) => persist('haven-laundry', laundry.map((item) => item.id === id ? { ...item, status } : item), setLaundry),
    addNotice: (item) => persist('haven-notices', [item, ...notices], setNotices),
    deleteNotice: (id) => persist('haven-notices', notices.filter((item) => item.id !== id), setNotices),
    addEvent: (item) => persist('haven-events', [item, ...events], setEvents),
    deleteEvent: (id) => persist('haven-events', events.filter((item) => item.id !== id), setEvents),
    addPost: (item) => persist('haven-posts', [item, ...posts], setPosts),
    addReply: (id, reply) => persist('haven-posts', posts.map((item) => item.id === id ? { ...item, comments: item.comments + 1, replies: [...(item.replies ?? []), reply] } : item), setPosts),
  }), [user, users, complaints, leaves, laundry, notices, events, posts, menu])

  return <HostelContext.Provider value={value}>{children}</HostelContext.Provider>
}

export function useHostel() {
  const context = useContext(HostelContext)
  if (!context) throw new Error('useHostel must be used within HostelProvider')
  return context
}
