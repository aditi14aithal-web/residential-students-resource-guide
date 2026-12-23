import type { Complaint, EventItem, ForumPost, LaundryRequest, LeaveRequest, Notice, User } from '../types'

export const demoUsers: User[] = [
  { id: 's1', name: 'Aarav Mehta', email: 'student@bmsce.ac.in', role: 'Student', hostel: 'BMS Residential Hostel', room: 'B-204', initials: 'AM' },
  { id: 'w1', name: 'Priya Sharma', email: 'warden@bmsce.ac.in', role: 'Warden', hostel: 'BMS Residential Hostel', room: 'Warden office', initials: 'PS' },
  { id: 'a1', name: 'Rohan Kapoor', email: 'admin@bmsce.ac.in', role: 'Admin', hostel: 'All hostels', room: 'Administration', initials: 'RK' },
]

export const seedComplaints: Complaint[] = [
  { id: 'C-1048', title: 'Water pressure in washroom', category: 'Maintenance', description: 'The shower pressure has been very low since yesterday evening.', student: 'Aarav Mehta', room: 'B-204', hostel: 'BMS Residential Hostel', status: 'In Progress', reply: 'Maintenance has been notified and will visit this afternoon.', date: 'Today, 9:42 AM' },
  { id: 'C-1047', title: 'Broken study room lamp', category: 'Facilities', description: 'One of the desk lamps in the second floor study room is not working.', student: 'Nisha Patel', room: 'A-118', hostel: 'BMS Residential Hostel', status: 'Pending', reply: '', date: 'Yesterday' },
  { id: 'C-1042', title: 'Wi-Fi connectivity issue', category: 'Internet', description: 'Wi-Fi disconnects frequently in the east wing.', student: 'Kabir Rao', room: 'C-306', hostel: 'BMS PG Hostel', status: 'Resolved', reply: 'Access point restarted. Please let us know if this happens again.', date: 'Oct 28' },
]

export const seedLeaves: LeaveRequest[] = [
  { id: 'L-208', student: 'Aarav Mehta', room: 'B-204', hostel: 'BMS Residential Hostel', destination: 'Mysuru', reason: 'Family visit', start: '2026-11-08', end: '2026-11-10', status: 'Pending', remarks: '' },
  { id: 'L-207', student: 'Nisha Patel', room: 'A-118', hostel: 'BMS Residential Hostel', destination: 'Whitefield, Bangalore', reason: 'Weekend at home', start: '2026-11-06', end: '2026-11-08', status: 'Approved', remarks: 'Have a safe journey. Return before 9 PM.' },
]

export const seedLaundry: LaundryRequest[] = [
  { id: 'W-325', student: 'Aarav Mehta', type: 'Wash & fold', quantity: 8, collection: '2026-11-05', status: 'Processing' },
  { id: 'W-324', student: 'Nisha Patel', type: 'Dry cleaning', quantity: 3, collection: '2026-11-04', status: 'Delivered' },
]

export const seedNotices: Notice[] = [
  { id: 'N-1', title: 'Water maintenance · North wing', body: 'Water supply will be paused on Thursday from 10:00 AM to 12:00 PM while our team completes scheduled tank maintenance. Please plan accordingly.', date: 'Nov 4, 2026', urgent: true },
  { id: 'N-2', title: 'Quiet hours reminder', body: 'A friendly reminder that quiet hours begin at 10:30 PM. Thank you for helping everyone get a restful night.', date: 'Nov 2, 2026', urgent: false },
  { id: 'N-3', title: 'Guest registration update', body: 'All overnight guests must be registered at the front desk at least 24 hours in advance.', date: 'Oct 30, 2026', urgent: false },
]

export const seedEvents: EventItem[] = [
  { id: 'E-1', title: 'Courtyard movie night', date: 'Nov 7, 2026', time: '7:30 PM', location: 'Maple Hall Courtyard', description: 'Bring a blanket and join us for an outdoor movie, snacks, and a relaxed evening with your neighbours.' },
  { id: 'E-2', title: 'Sunday farmers market', date: 'Nov 9, 2026', time: '9:00 AM', location: 'Main lawn', description: 'Fresh produce, local makers, and coffee. Open to all residents.' },
]

export const seedPosts: ForumPost[] = [
  { id: 'F-1', author: 'Nisha Patel', category: 'Food', title: 'Anyone up for a chai run after class?', body: 'Found a lovely little spot just around the corner. Happy to share directions!', comments: 8, date: '2 hours ago', replies: ['Count me in! What time were you thinking?', 'That place has the best ginger chai.'] },
  { id: 'F-2', author: 'Kabir Rao', category: 'Facilities', title: 'Study room hours during finals week', body: 'Could we keep the second-floor study room open a little later next week?', comments: 12, date: 'Yesterday', replies: ['Great idea, even an extra hour would help.', 'I can bring this up with the warden.'] },
]

export const weeklyMenu = [
  { day: 'Wednesday', date: 'Nov 4', meals: { Breakfast: 'Masala omelette, toast & seasonal fruit', Lunch: 'Paneer makhani, jeera rice & salad', Snacks: 'Vegetable cutlets & chai', Dinner: 'Dal tadka, aloo gobi & warm rotis' } },
  { day: 'Thursday', date: 'Nov 5', meals: { Breakfast: 'Poha with peanuts & fresh juice', Lunch: 'Chole, steamed rice & cucumber raita', Snacks: 'Banana bread & coffee', Dinner: 'Grilled chicken, sautéed vegetables & rice' } },
  { day: 'Friday', date: 'Nov 6', meals: { Breakfast: 'Idli, sambar & coconut chutney', Lunch: 'Veg biryani, raita & papad', Snacks: 'Corn chaat & lemonade', Dinner: 'Pasta primavera & garlic bread' } },
]
