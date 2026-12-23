const { fakerEN_IN: faker } = require('@faker-js/faker');
const fs = require('fs');
const path = require('path');

faker.seed(2026);

const N_STUDENTS = 300;
const N_COMPLAINTS = 400;
const N_LEAVES = 250;
const N_LAUNDRY = 400;
const N_POSTS = 120;

const HOSTELS = ['BMS Residential Hostel', 'BMS PG Hostel', 'BMS Girls Hostel'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (min, max) => faker.number.int({ min, max });
const initials = (name) => name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (d) => d.toISOString().slice(0, 10);
const nice = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
const short = (d) => `${MONTHS[d.getMonth()]} ${d.getDate()}`;
const daysAgo = (n) => new Date(Date.now() - n * 86400000);
const daysAhead = (n) => new Date(Date.now() + n * 86400000);

const users = [
  { id: 's1', name: 'Aarav Mehta', email: 'student@bmsce.ac.in', role: 'Student', hostel: 'BMS Residential Hostel', room: 'B-204', initials: 'AM' },
  { id: 'w1', name: 'Priya Sharma', email: 'warden@bmsce.ac.in', role: 'Warden', hostel: 'BMS Residential Hostel', room: 'Warden office', initials: 'PS' },
  { id: 'a1', name: 'Rohan Kapoor', email: 'admin@bmsce.ac.in', role: 'Admin', hostel: 'All hostels', room: 'Administration', initials: 'RK' },
];
const usedEmails = new Set(users.map((u) => u.email));
const uniqueEmail = (name) => {
  const base = name.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.');
  let email = `${base}@bmsce.ac.in`, n = 1;
  while (usedEmails.has(email)) email = `${base}${++n}@bmsce.ac.in`;
  usedEmails.add(email);
  return email;
};

HOSTELS.slice(1).forEach((hostel, i) => {
  const name = faker.person.fullName();
  users.push({ id: `w${i + 2}`, name, email: uniqueEmail(name), role: 'Warden', hostel, room: 'Warden office', initials: initials(name) });
});

const students = [];
for (let i = 0; i < N_STUDENTS; i++) {
  const hostel = pick(HOSTELS);
  const sex = hostel === 'BMS Girls Hostel' ? 'female' : 'male';
  const name = faker.person.fullName({ sex });
  students.push({
    id: `s${i + 2}`, name, email: uniqueEmail(name), role: 'Student', hostel,
    room: `${pick(['A', 'B', 'C', 'D'])}-${int(1, 4)}${String(int(1, 30)).padStart(2, '0')}`,
    initials: initials(name),
  });
}
users.push(...students);
const allStudents = [users[0], ...students];

const complaintBank = {
  Maintenance: [['Water pressure in washroom', 'The shower pressure has been very low since yesterday evening.'], ['Leaking tap', 'The tap in the common washroom keeps dripping all night.'], ['Fan making noise', 'The ceiling fan in my room makes a loud grinding sound.']],
  Facilities: [['Broken study room lamp', 'One of the desk lamps in the study room is not working.'], ['Cupboard lock stuck', 'My cupboard lock is jammed and the key will not turn.'], ['Gym equipment broken', 'The treadmill in the hostel gym has stopped working.']],
  Internet: [['Wi-Fi connectivity issue', 'Wi-Fi disconnects frequently in our wing.'], ['No signal in room', 'There is almost no Wi-Fi signal in my room.'], ['Slow internet at night', 'Speeds drop badly after 9 PM every day.']],
  Food: [['Mess food quality', 'The dinner served yesterday was undercooked.'], ['Long queue at lunch', 'The lunch queue is taking over 30 minutes.'], ['Water cooler empty', 'The drinking water cooler near the mess is out of order.']],
  Cleanliness: [['Corridor not cleaned', 'Our floor corridor was not cleaned for two days.'], ['Garbage not collected', 'Dustbins on the second floor are overflowing.'], ['Washroom unclean', 'The common washroom needs urgent cleaning.']],
  Security: [['Gate left open at night', 'The side gate was found unlocked after 11 PM.'], ['CCTV not working', 'The camera near the entrance appears to be off.']],
};
const replies = {
  'In Progress': ['Maintenance has been notified and will visit this afternoon.', 'We have assigned this to the concerned team.'],
  Resolved: ['Fixed. Please let us know if this happens again.', 'Issue resolved by the maintenance team.'],
  Pending: [''],
};
const fmtDate = (n) => (n === 0 ? `Today, ${int(8, 11)}:${String(int(0, 59)).padStart(2, '0')} AM` : n === 1 ? 'Yesterday' : short(daysAgo(n)));
const complaints = Array.from({ length: N_COMPLAINTS }, (_, i) => {
  const s = pick(allStudents);
  const category = pick(Object.keys(complaintBank));
  const [title, description] = pick(complaintBank[category]);
  const status = pick(['Pending', 'Pending', 'In Progress', 'Resolved', 'Resolved', 'Resolved']);
  return {
    id: `C-${1048 + N_COMPLAINTS - i}`, title, category, description,
    student: s.name, room: s.room, hostel: s.hostel, status,
    reply: pick(replies[status]), date: fmtDate(Math.min(i === 0 ? 0 : Math.floor(i / 4), 90)),
  };
});

const destinations = ['Mysuru', 'Mangaluru', 'Whitefield, Bangalore', 'Chennai', 'Hyderabad', 'Hubballi', 'Kochi', 'Pune', 'Coimbatore'];
const leaveReasons = ['Family visit', 'Weekend at home', 'Medical appointment', 'Festival at home', "Cousin's wedding", 'Internship interview'];
const leaves = Array.from({ length: N_LEAVES }, (_, i) => {
  const s = pick(allStudents);
  const start = daysAhead(int(-40, 30));
  const end = new Date(start.getTime() + int(1, 6) * 86400000);
  const status = pick(['Pending', 'Approved', 'Approved', 'Rejected']);
  return {
    id: `L-${208 + N_LEAVES - i}`, student: s.name, room: s.room, hostel: s.hostel,
    destination: pick(destinations), reason: pick(leaveReasons), start: iso(start), end: iso(end), status,
    remarks: status === 'Approved' ? 'Have a safe journey. Return before 9 PM.' : status === 'Rejected' ? 'Exams are scheduled during these dates.' : '',
  };
});

const laundry = Array.from({ length: N_LAUNDRY }, (_, i) => ({
  id: `W-${325 + N_LAUNDRY - i}`, student: pick(allStudents).name,
  type: pick(['Wash & fold', 'Dry cleaning', 'Iron only', 'Wash & iron']),
  quantity: int(2, 15), collection: iso(daysAgo(Math.floor(i / 6) - 2)),
  status: pick(['Requested', 'Collected', 'Processing', 'Delivered', 'Delivered']),
}));

const noticeBank = [
  ['Water maintenance · North wing', 'Water supply will be paused from 10:00 AM to 12:00 PM for scheduled tank maintenance. Please plan accordingly.', true],
  ['Quiet hours reminder', 'Quiet hours begin at 10:30 PM. Thank you for helping everyone get a restful night.', false],
  ['Guest registration update', 'All overnight guests must be registered at the front desk at least 24 hours in advance.', false],
  ['Power outage scheduled', 'Electricity will be off from 2 PM to 4 PM on Saturday for line maintenance.', true],
  ['Mess timing change during exams', 'Dinner will be served until 10:00 PM during the exam fortnight.', false],
  ['Fire drill this week', 'A fire drill will take place on Friday at 5 PM. All residents must assemble in the courtyard.', true],
  ['Room inspection', 'Routine room inspections will be held on Tuesday between 4 PM and 6 PM.', false],
  ['Laundry pickup timings updated', 'Laundry collection is now between 7 AM and 9 AM on weekdays.', false],
  ['Hostel fee reminder', 'The next installment is due by the 15th. Please contact the office for queries.', true],
  ['Winter break guidelines', 'Residents leaving for the break must submit a leave request and return keys to the warden.', false],
];
const notices = noticeBank.map(([title, body, urgent], i) => ({ id: `N-${noticeBank.length - i}`, title, body, date: nice(daysAgo(i * 3)), urgent }));

const eventBank = [
  ['Courtyard movie night', '7:30 PM', 'Maple Hall Courtyard', 'Bring a blanket and join us for an outdoor movie, snacks and a relaxed evening.'],
  ['Sunday farmers market', '9:00 AM', 'Main lawn', 'Fresh produce, local makers and coffee. Open to all residents.'],
  ['Inter-hostel cricket tournament', '8:00 AM', 'College ground', 'Sign up your team of 11 at the warden office.'],
  ['Hackathon night', '6:00 PM', 'Common hall', 'Build something in 12 hours. Pizza provided.'],
  ['Cultural fest', '5:00 PM', 'Auditorium', 'Music, dance and drama performances by residents.'],
  ['Blood donation camp', '10:00 AM', 'Hostel lobby', 'Organised with the local blood bank. All healthy residents welcome.'],
  ['Quiz contest', '4:00 PM', 'Study room', 'General knowledge quiz with prizes for the top three teams.'],
  ['Yoga morning', '6:30 AM', 'Main lawn', 'A relaxed yoga session for beginners and regulars.'],
  ['Diwali celebration', '7:00 PM', 'Courtyard', 'Lamps, sweets and rangoli competition.'],
  ['Open mic evening', '7:00 PM', 'Common hall', 'Songs, poems and stand-up. Sign up at the door.'],
];
const events = eventBank.map(([title, time, location, description], i) => ({ id: `E-${eventBank.length - i}`, title, date: nice(daysAhead(i * 4 + 2)), time, location, description }));

const postBank = {
  Food: [['Anyone up for a chai run after class?', 'Found a lovely little spot just around the corner. Happy to share directions!'], ['Best dosa near campus?', 'Looking for a good breakfast place that opens early.']],
  Facilities: [['Study room hours during finals week', 'Could we keep the second-floor study room open a little later next week?'], ['Need a second printer', 'The one printer has a queue all the time.']],
  Events: [['Weekend trip to Nandi Hills', 'Planning a morning trip. Who is in? Splitting cab costs.'], ['Cricket team signups', 'We need 3 more players for the inter-hostel tournament.']],
  Academics: [['Looking for DSA study partners', 'Preparing for placements, would love a regular study group.'], ["Sharing last year's notes", 'Happy to share semester 3 notes for anyone who needs them.']],
  General: [['Lost: black umbrella', 'Left it in the mess yesterday. Please ping me if found.'], ['Roommate recommendations?', 'Moving rooms next month, any tips for finding a good roommate?']],
};
const replyBank = ['Count me in!', 'Great idea, even an extra hour would help.', 'I can bring this up with the warden.', 'Thanks for sharing this!', 'Same issue here, hope it gets fixed soon.', 'That place has the best ginger chai.', 'DM me, I can help.'];
const postDate = (i) => (i < 3 ? (i === 0 ? '1 hour ago' : `${i + 1} hours ago`) : i < 8 ? 'Yesterday' : short(daysAgo(Math.floor(i / 3))));
const posts = Array.from({ length: N_POSTS }, (_, i) => {
  const category = pick(Object.keys(postBank));
  const [title, body] = pick(postBank[category]);
  const postReplies = Array.from({ length: int(0, 4) }, () => pick(replyBank));
  return { id: `F-${N_POSTS - i}`, author: pick(allStudents).name, category, title, body, comments: postReplies.length + int(0, 8), date: postDate(i), replies: postReplies };
});

const meals = {
  Breakfast: ['Masala omelette, toast & seasonal fruit', 'Poha with peanuts & fresh juice', 'Idli, sambar & coconut chutney', 'Aloo paratha with curd', 'Upma & filter coffee', 'Dosa with chutney', 'Poori bhaji'],
  Lunch: ['Paneer makhani, jeera rice & salad', 'Chole, steamed rice & cucumber raita', 'Veg biryani, raita & papad', 'Rajma chawal & salad', 'Sambar rice, poriyal & curd', 'Chapati, dal & mixed veg', 'Pulao & paneer curry'],
  Snacks: ['Vegetable cutlets & chai', 'Banana bread & coffee', 'Corn chaat & lemonade', 'Samosa & tea', 'Sprouts salad & juice', 'Bhel puri & chai', 'Biscuits & milk'],
  Dinner: ['Dal tadka, aloo gobi & warm rotis', 'Grilled chicken, sautéed vegetables & rice', 'Pasta primavera & garlic bread', 'Egg curry, rice & salad', 'Veg fried rice & manchurian', 'Parotta & kurma', 'Chapati, dal fry & jeera aloo'],
};
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const menu = Array.from({ length: 7 }, (_, i) => {
  const d = daysAhead(i);
  return { day: DAYS[d.getDay()], date: short(d), meals: { Breakfast: meals.Breakfast[i], Lunch: meals.Lunch[i], Snacks: meals.Snacks[i], Dinner: meals.Dinner[i] } };
});

const state = { users, complaints, leaves, laundry, notices, events, posts, menu };
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'data', 'state.json'), JSON.stringify(state, null, 2));
Object.entries(state).forEach(([k, v]) => console.log(`${k}: ${v.length}`));
console.log('\nSaved to data/state.json');
console.log('Log in as: student@bmsce.ac.in (Student), warden@bmsce.ac.in (Warden), admin@bmsce.ac.in (Admin)');