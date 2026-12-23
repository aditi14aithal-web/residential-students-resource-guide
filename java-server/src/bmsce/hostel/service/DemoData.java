package bmsce.hostel.service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.Set;

/** Makes the sample records. All people and all requests here are invented. */
public final class DemoData {
    public static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");

    private static final String[] HOSTELS = {
        "BMS Residential Hostel", "BMS PG Hostel", "BMS Girls Hostel"};
    private static final int[] CAPACITY = {120, 130, 110};
    private static final String[] MEN = {
        "Aditya", "Akash", "Aniket", "Arjun", "Bharath", "Chetan", "Darshan", "Dev", "Farhan",
        "Ganesh", "Harsha", "Ishaan", "Joel", "Kabir", "Karthik", "Kiran", "Manoj", "Mohit",
        "Naveen", "Nikhil", "Omkar", "Pranav", "Rahul", "Rakesh", "Rohit", "Sameer", "Sanjay",
        "Shreyas", "Siddharth", "Suhas", "Tarun", "Tejas", "Uday", "Varun", "Vikram", "Vinay",
        "Vishal", "Yash", "Zaid", "Abhishek"};
    private static final String[] WOMEN = {
        "Aisha", "Ananya", "Anjali", "Bhavana", "Chaitra", "Deepika", "Divya", "Esha", "Fatima",
        "Gayatri", "Harini", "Isha", "Janhavi", "Kavya", "Keerthana", "Lakshmi", "Meera",
        "Megha", "Nandini", "Neha", "Nisha", "Pallavi", "Pooja", "Pragati", "Rachana", "Riya",
        "Sahana", "Sanjana", "Shreya", "Sindhu", "Sneha", "Spoorthi", "Swathi", "Tanvi", "Usha",
        "Vaishnavi", "Varsha", "Vidya", "Yamini", "Zoya"};
    private static final String[] FAMILY = {
        "Acharya", "Bhat", "Chandra", "Desai", "D'Souza", "Gowda", "Hegde", "Iyer", "Jain",
        "Joshi", "Kamath", "Khan", "Kulkarni", "Kumar", "Menon", "Mehta", "Murthy", "Nair",
        "Naik", "Patel", "Patil", "Pillai", "Prabhu", "Rao", "Reddy", "Sharma", "Shenoy",
        "Shetty", "Singh", "Verma"};

    private static final String[][] PROBLEMS = {
        {"Maintenance", "Water pressure in washroom", "The shower pressure is very low since yesterday evening."},
        {"Maintenance", "Leaking tap", "The tap in the common washroom drips all night."},
        {"Maintenance", "Fan makes noise", "The ceiling fan in my room makes a loud sound."},
        {"Facilities", "Study room lamp is broken", "One of the desk lamps in the study room does not work."},
        {"Facilities", "Cupboard lock is stuck", "My cupboard lock is jammed and the key does not turn."},
        {"Facilities", "Treadmill does not start", "The treadmill in the hostel gym stopped yesterday."},
        {"Internet", "Wi-Fi disconnects", "The Wi-Fi disconnects many times each evening in our wing."},
        {"Internet", "No signal in room", "There is almost no Wi-Fi signal in my room."},
        {"Internet", "Slow internet at night", "The speed drops after 9 PM every day."},
        {"Food", "Dinner was undercooked", "The rice served at dinner yesterday was not fully cooked."},
        {"Food", "Long queue at lunch", "The lunch queue takes more than 30 minutes."},
        {"Food", "Water cooler is empty", "The drinking water cooler near the mess does not work."},
        {"Housekeeping", "Corridor is not clean", "Our floor corridor was not cleaned for two days."},
        {"Housekeeping", "Garbage is not collected", "The dustbins on the second floor are full."},
        {"Security", "Side gate open at night", "The side gate was not locked at 11 PM."},
        {"Security", "Camera is off", "The camera near the entrance seems to be off."}};
    private static final String[] PLACES = {
        "Mysuru", "Mangaluru", "Hubballi", "Shivamogga", "Chennai", "Hyderabad", "Kochi", "Pune",
        "Coimbatore"};
    private static final String[] REASONS = {
        "Family visit", "Weekend at home", "Medical appointment", "Festival at home",
        "Cousin's wedding", "Internship interview"};
    private static final String[] SERVICES = {"Wash & fold", "Dry cleaning", "Ironing only"};
    private static final String[][] NOTICES = {
        {"Water maintenance in the north wing", "The water supply stops from 10:00 AM to 12:00 PM tomorrow for tank maintenance. Please store the water that you need.", "urgent"},
        {"Quiet hours", "Quiet hours start at 10:30 PM. Thank you for helping everyone to sleep well.", ""},
        {"Guest registration", "Register all overnight guests at the front desk at least 24 hours before they arrive.", ""},
        {"Power cut on Saturday", "The electricity will be off from 2 PM to 4 PM on Saturday for line maintenance.", "urgent"},
        {"Mess time during exams", "The mess serves dinner until 10:00 PM during the exam weeks.", ""},
        {"Fire drill", "A fire drill takes place on Friday at 5 PM. All residents must meet in the courtyard.", "urgent"},
        {"Room inspection", "The room inspection is on Tuesday between 4 PM and 6 PM.", ""},
        {"New laundry pickup time", "The laundry team now collects clothes between 7 AM and 9 AM on weekdays.", ""},
        {"Hostel fee", "Pay the next part of the hostel fee by the 15th. Contact the office for questions.", ""},
        {"Semester break", "Send a leave request before you go home, and give your key to the warden.", ""}};
    private static final String[][] EVENTS = {
        {"Courtyard movie night", "19:30", "Hostel courtyard", "Bring a blanket and watch an outdoor movie with your neighbours."},
        {"Inter-hostel cricket", "08:00", "College ground", "Register your team of 11 at the warden office."},
        {"Hackathon night", "18:00", "Common hall", "Build a project in 12 hours. Food is available."},
        {"Yoga morning", "06:30", "Main lawn", "A relaxed yoga session for new and regular members."},
        {"Cultural fest", "17:00", "Auditorium", "Residents perform music, dance and drama."},
        {"Blood donation camp", "10:00", "Hostel lobby", "Organised with the local blood bank."},
        {"Quiz contest", "16:00", "Study room", "A general knowledge quiz with prizes for three teams."},
        {"Open mic evening", "19:00", "Common hall", "Songs, poems and comedy. Register at the door."}};
    private static final String[][] POSTS = {
        {"Food", "Anyone for a chai after class?", "I found a good place near the back gate. I can share the directions."},
        {"Food", "Best dosa near campus?", "I want a breakfast place that opens early."},
        {"Facilities", "Study room hours in exam week", "Can we keep the second-floor study room open later next week?"},
        {"Facilities", "We need a second printer", "The one printer always has a queue."},
        {"General Discussion", "Trip to Nandi Hills", "We plan a morning trip and share the cab. Who wants to join?"},
        {"General Discussion", "Lost: black umbrella", "I left it in the mess yesterday. Please tell me if you find it."},
        {"General Discussion", "DSA study partners", "I want a regular study group for data structures."},
        {"Suggestions", "Share last year's notes", "I have semester 3 notes for anyone who needs them."},
        {"Suggestions", "More vegetables at dinner", "Can the mess add one more vegetable dish on weekdays?"}};
    private static final String[] REPLIES = {
        "Count me in!", "Good idea. One extra hour helps a lot.", "I can ask the warden about this.",
        "Thank you for this!", "I have the same problem.", "That place has good ginger chai.",
        "Send me a message, I can help."};
    private static final String[][] FOOD = {
        {"Monday", "Idli, sambar and chutney", "Rajma, rice and salad", "Vegetable cutlet and tea", "Chapati, dal and aloo gobi"},
        {"Tuesday", "Poha and fruit", "Sambar rice, poriyal and curd", "Corn chaat and lemonade", "Veg fried rice and manchurian"},
        {"Wednesday", "Masala dosa and chutney", "Paneer makhani and jeera rice", "Samosa and tea", "Chapati, dal fry and beans"},
        {"Thursday", "Aloo paratha and curd", "Chole, rice and cucumber raita", "Banana bread and coffee", "Egg curry or paneer curry, rice"},
        {"Friday", "Upma and filter coffee", "Veg biryani, raita and papad", "Sprouts salad and juice", "Parotta and vegetable kurma"},
        {"Saturday", "Poori bhaji", "Bisi bele bath and boondi", "Bhel puri and tea", "Pasta and garlic bread"},
        {"Sunday", "Set dosa and vegetable sagu", "Special thali with sweet", "Biscuits and milk", "Pulao and paneer curry"}};

    private final Random random = new Random(2026);
    private final LocalDate today = LocalDate.now(INDIA);
    private final Instant now = Instant.now();
    private final Set<String> names = new HashSet<>();

    private DemoData() {
    }

    public static Map<String, List<Map<String, Object>>> create() {
        return new DemoData().build();
    }

    private Map<String, List<Map<String, Object>>> build() {
        List<Map<String, Object>> users = new ArrayList<>();
        users.add(person("s1", "Aarav Mehta", "student@bmsce.ac.in", "Student", HOSTELS[0], "B-204"));
        users.add(person("w1", "Priya Sharma", "warden@bmsce.ac.in", "Warden", HOSTELS[0], "Warden office"));
        users.add(person("a1", "Rohan Kapoor", "admin@bmsce.ac.in", "Admin", "All hostels", "Administration"));
        users.add(person("w2", "Suresh Kamath", "warden.pg@bmsce.ac.in", "Warden", HOSTELS[1], "Warden office"));
        users.add(person("w3", "Latha Murthy", "warden.girls@bmsce.ac.in", "Warden", HOSTELS[2], "Warden office"));
        for (Map<String, Object> user : users) {
            names.add((String) user.get("name"));
        }
        List<Map<String, Object>> students = new ArrayList<>();
        students.add(users.get(0));
        for (int i = 2; i <= 300; i++) {
            String hostel = pick(HOSTELS);
            String name = newName(hostel.equals(HOSTELS[2]) ? WOMEN : MEN);
            String email = name.toLowerCase(Locale.ROOT).replace("'", "").replace(' ', '.')
                    + "@example.com";
            String room = "ABCD".charAt(random.nextInt(4)) + "-" + (1 + random.nextInt(4))
                    + String.format("%02d", 1 + random.nextInt(30));
            students.add(person("s" + i, name, email, "Student", hostel, room));
        }
        users.addAll(students.subList(1, students.size()));

        Map<String, List<Map<String, Object>>> data = new LinkedHashMap<>();
        data.put("users", users);
        data.put("hostels", hostels());
        data.put("complaints", complaints(students));
        data.put("leaves", leaves(students));
        data.put("laundry", laundry(students));
        data.put("notices", notices());
        data.put("events", events());
        data.put("posts", posts(students));
        data.put("menu", menu());
        return data;
    }

    private List<Map<String, Object>> hostels() {
        String[] places = {"North campus", "East campus", "South campus"};
        List<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < HOSTELS.length; i++) {
            list.add(record("id", "h" + (i + 1), "name", HOSTELS[i], "location", places[i],
                    "capacity", CAPACITY[i]));
        }
        return list;
    }

    private List<Map<String, Object>> complaints(List<Map<String, Object>> students) {
        List<Map<String, Object>> list = new ArrayList<>();
        double daysOld = 0;
        for (int i = 0; i < 400; i++) {
            // The first records give the demo student a history.
            boolean demo = i == 1 || i == 9 || i == 30;
            daysOld += random.nextDouble() * 0.4;
            String status = i == 1 || daysOld < 3 && random.nextInt(3) > 0 ? "Pending"
                    : daysOld < 12 && random.nextInt(3) == 0 ? "In Progress" : "Resolved";
            String[] problem = pick(PROBLEMS);
            Map<String, Object> item = request("C-" + (1400 - i), demo ? students.get(0)
                    : pick(students), daysOld);
            item.put("title", problem[1]);
            item.put("category", problem[0]);
            item.put("description", problem[2]);
            item.put("status", status);
            item.put("reply", status.equals("Pending") ? "" : status.equals("Resolved")
                    ? "This is complete. Tell us if you see the problem again."
                    : "The hostel team has the details and works on this now.");
            list.add(item);
        }
        return list;
    }

    private List<Map<String, Object>> leaves(List<Map<String, Object>> students) {
        List<Map<String, Object>> list = new ArrayList<>();
        double daysOld = 0;
        for (int i = 0; i < 250; i++) {
            boolean demo = i == 2 || i == 60;
            daysOld += random.nextDouble() * 0.5;
            LocalDate start = today.minusDays((long) daysOld).plusDays(2 + random.nextInt(12));
            boolean past = !start.isAfter(today);
            String status = !past && (i == 2 || random.nextInt(5) < 3) ? "Pending"
                    : random.nextInt(4) == 0 ? "Rejected" : "Approved";
            Map<String, Object> item = request("L-" + (650 - i), demo ? students.get(0)
                    : pick(students), daysOld);
            item.put("destination", pick(PLACES));
            item.put("reason", pick(REASONS));
            item.put("start", start.toString());
            item.put("end", start.plusDays(1 + random.nextInt(6)).toString());
            item.put("status", status);
            item.put("remarks", status.equals("Approved") ? "Have a safe journey."
                    : status.equals("Rejected") ? "You have exams on these dates." : "");
            list.add(item);
        }
        return list;
    }

    private List<Map<String, Object>> laundry(List<Map<String, Object>> students) {
        String[] steps = {"Requested", "Collected", "Processing", "Delivered"};
        List<Map<String, Object>> list = new ArrayList<>();
        double daysOld = 0;
        for (int i = 0; i < 400; i++) {
            boolean demo = i == 3 || i == 45 || i == 120;
            daysOld += random.nextDouble() * 0.14;
            int step = Math.min(3, (int) daysOld + random.nextInt(2));
            Map<String, Object> item = request("W-" + (900 - i), demo ? students.get(0)
                    : pick(students), daysOld);
            item.put("type", pick(SERVICES));
            item.put("quantity", 2 + random.nextInt(14));
            item.put("collection", today.minusDays((long) daysOld).plusDays(1).toString());
            item.put("status", steps[step]);
            list.add(item);
        }
        return list;
    }

    private List<Map<String, Object>> notices() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < NOTICES.length; i++) {
            list.add(record("id", "N-" + (NOTICES.length - i), "title", NOTICES[i][0],
                    "body", NOTICES[i][1], "createdAt", ago(i * 3 + 0.1),
                    "urgent", !NOTICES[i][2].isEmpty()));
        }
        return list;
    }

    private List<Map<String, Object>> events() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < EVENTS.length; i++) {
            list.add(record("id", "E-" + (i + 1), "title", EVENTS[i][0],
                    "date", today.plusDays(i * 5 + 3).toString(), "time", EVENTS[i][1],
                    "location", EVENTS[i][2], "description", EVENTS[i][3]));
        }
        return list;
    }

    private List<Map<String, Object>> posts(List<Map<String, Object>> students) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (int i = 0; i < 60; i++) {
            String[] post = POSTS[i % POSTS.length];
            Set<String> replies = new LinkedHashSet<>();
            for (int j = random.nextInt(5); j > 0; j--) {
                replies.add(pick(REPLIES));
            }
            list.add(record("id", "F-" + (200 - i), "author", pick(students).get("name"),
                    "category", post[0], "title", post[1], "body", post[2],
                    "createdAt", ago(i / 3.0 + 0.05), "replies", new ArrayList<>(replies)));
        }
        return list;
    }

    private List<Map<String, Object>> menu() {
        List<Map<String, Object>> list = new ArrayList<>();
        for (String[] day : FOOD) {
            list.add(record("id", day[0], "meals", record("Breakfast", day[1], "Lunch", day[2],
                    "Snacks", day[3], "Dinner", day[4])));
        }
        return list;
    }

    private static Map<String, Object> person(String id, String name, String email, String role,
                                              String hostel, String room) {
        return record("id", id, "name", name, "email", email, "role", role, "hostel", hostel,
                "room", room);
    }

    private Map<String, Object> request(String id, Map<String, Object> student, double daysOld) {
        return record("id", id, "student", student.get("name"), "room", student.get("room"),
                "hostel", student.get("hostel"), "createdAt", ago(daysOld + 0.02));
    }

    private String ago(double days) {
        return Instant.ofEpochSecond(now.minus(Duration.ofSeconds((long) (days * 86_400)))
                .getEpochSecond()).toString();
    }

    private String newName(String[] first) {
        String name;
        do {
            name = pick(first) + " " + pick(FAMILY);
        } while (!names.add(name));
        return name;
    }

    private <T> T pick(T[] items) {
        return items[random.nextInt(items.length)];
    }

    private <T> T pick(List<T> items) {
        return items.get(random.nextInt(items.size()));
    }

    private static Map<String, Object> record(Object... pairs) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) {
            map.put((String) pairs[i], pairs[i + 1]);
        }
        return map;
    }
}
