package bmsce.hostel;

import bmsce.hostel.json.Json;
import bmsce.hostel.service.HostelService;
import bmsce.hostel.web.ApiServer;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Starts a real server with a new data folder and checks the rules through HTTP. */
public final class ServerTests {
    private static final HttpClient CLIENT = HttpClient.newHttpClient();
    private static final String HOME = "BMS Residential Hostel";
    private static String base;
    private static int passed;
    private static int failed;

    private ServerTests() {
    }

    public static void main(String[] args) throws Exception {
        Path folder = Files.createTempDirectory("hostel-test");
        ApiServer server = open(folder);
        jsonTests();
        roleTests();
        complaintTests();
        leaveTests();
        laundryTests();
        contentTests();
        webTests();

        server.stop();
        server = open(folder);
        check("data stays after a restart", find("w1", "complaints", "C-T1") != null
                && "Resolved".equals(find("w1", "complaints", "C-T1").get("status")));
        server.stop();
        System.out.println(passed + " passed, " + failed + " failed");
        System.exit(failed == 0 ? 0 : 1);
    }

    private static ApiServer open(Path folder) throws IOException {
        ApiServer server = new ApiServer(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0),
                new HostelService(folder), Paths.get("dist"));
        server.start();
        base = "http://localhost:" + server.getPort();
        return server;
    }

    private static void jsonTests() {
        String text = "{\"a\":[1,2.5,true,null],\"b\":\"line\\n \\\"q\\\" \u20b9\"}";
        check("JSON: read and write give the same text", Json.write(Json.parse(text)).equals(text));
        for (String bad : new String[] {"{", "[1,]", "{\"a\" 1}", "\"x", "1 2", ""}) {
            boolean refused = false;
            try {
                Json.parse(bad);
            } catch (IllegalArgumentException reason) {
                refused = true;
            }
            check("JSON: refuses " + bad, refused);
        }
    }

    private static void roleTests() throws Exception {
        check("login: correct role", send("POST", "/api/login", null,
                map("email", "Student@bmsce.ac.in", "role", "Student")).statusCode() == 200);
        check("login: wrong role", send("POST", "/api/login", null,
                map("email", "student@bmsce.ac.in", "role", "Admin")).statusCode() == 403);
        check("state: needs a user", send("GET", "/api/state", null, null).statusCode() == 403);
        boolean own = true;
        for (Map<String, Object> item : list("s1", "complaints")) {
            own &= item.get("student").equals("Aarav Mehta");
        }
        check("student sees only own complaints", own && !list("s1", "complaints").isEmpty());
        boolean hostel = true;
        for (Map<String, Object> item : list("w1", "leaves")) {
            hostel &= item.get("hostel").equals(HOME);
        }
        check("warden sees only one hostel", hostel && !list("w1", "leaves").isEmpty());
        check("admin sees all", list("a1", "complaints").size() == 400
                && list("a1", "users").size() == 304);
    }

    private static void complaintTests() throws Exception {
        Map<String, Object> item = request("C-T1");
        item.putAll(map("title", "Test fan", "category", "Maintenance", "description",
                "The fan does not turn", "status", "Pending", "reply", ""));
        check("student sends a complaint", put("s1", "complaints", item) == 200);
        check("student cannot change it later", put("s1", "complaints", item) == 403);
        Map<String, Object> other = new LinkedHashMap<>(item);
        other.putAll(map("id", "C-T2", "student", "Someone Else"));
        check("student cannot use another name", put("s1", "complaints", other) == 403);
        Map<String, Object> done = new LinkedHashMap<>(item);
        done.putAll(map("id", "C-T3", "status", "Resolved"));
        check("student cannot start with Resolved", put("s1", "complaints", done) == 403);
        item.putAll(map("status", "Resolved", "reply", "Complete"));
        check("warden of another hostel cannot answer", put("w2", "complaints", item) == 403);
        check("warden answers", put("w1", "complaints", item) == 200);
        check("student sees the answer",
                "Complete".equals(find("s1", "complaints", "C-T1").get("reply")));
        item.put("status", "Lost");
        check("unknown status is refused", put("w1", "complaints", item) == 400);
        Map<String, Object> empty = new LinkedHashMap<>(item);
        empty.putAll(map("id", "C-T4", "status", "Pending", "reply", "", "title", "  "));
        check("empty title is refused", put("s1", "complaints", empty) == 400);
    }

    private static void leaveTests() throws Exception {
        Map<String, Object> item = request("L-T1");
        item.putAll(map("destination", "Mysuru", "reason", "Family", "start", "2027-01-10",
                "end", "2027-01-08", "status", "Pending", "remarks", ""));
        check("leave: end before start is refused", put("s1", "leaves", item) == 400);
        item.put("end", "2027-01-12");
        check("leave: correct dates", put("s1", "leaves", item) == 200);
        item.putAll(map("status", "Approved", "end", "2027-02-12"));
        check("leave: warden cannot change the dates", put("w1", "leaves", item) == 400);
        item.put("end", "2027-01-12");
        check("leave: warden approves", put("w1", "leaves", item) == 200);
    }

    private static void laundryTests() throws Exception {
        Map<String, Object> item = request("W-T1");
        item.putAll(map("type", "Wash & fold", "quantity", 0, "collection", "2027-01-10",
                "status", "Requested"));
        check("laundry: 0 pieces is refused", put("s1", "laundry", item) == 400);
        item.put("quantity", 5);
        check("laundry: 5 pieces", put("s1", "laundry", item) == 200);
        item.put("status", "Processing");
        check("laundry: moves forward", put("w1", "laundry", item) == 200);
        item.put("status", "Collected");
        check("laundry: cannot move back", put("w1", "laundry", item) == 400);
    }

    private static void contentTests() throws Exception {
        Map<String, Object> notice = map("id", "N-T1", "title", "Test", "body", "Test notice",
                "createdAt", Instant.now().toString(), "urgent", true);
        check("notice: student cannot publish", put("s1", "notices", notice) == 403);
        check("notice: admin publishes", put("a1", "notices", notice) == 200);
        check("notice: student cannot delete", delete("s1", "notices/N-T1") == 403);
        check("notice: admin deletes", delete("a1", "notices/N-T1") == 200);
        check("notice: second delete is refused", delete("a1", "notices/N-T1") == 400);
        Map<String, Object> event = map("id", "E-T1", "title", "Quiz", "date", "2027-01-20",
                "time", "25:00", "location", "Hall", "description", "Test");
        check("event: 25:00 is refused", put("a1", "events", event) == 400);
        Map<String, Object> post = map("id", "F-T1", "author", "Aarav Mehta", "category", "Food",
                "title", "Test", "body", "Test post", "createdAt", Instant.now().toString(),
                "replies", List.of());
        check("forum: student writes", put("s1", "posts", post) == 200);
        post.put("replies", List.of("First"));
        check("forum: another student replies", put("s2", "posts", post) == 200);
        post.put("body", "Changed");
        check("forum: nobody changes the text", put("s2", "posts", post) == 403);
        Map<String, Object> person = map("id", "s-T1", "name", "New Student", "email",
                "student@bmsce.ac.in", "role", "Student", "hostel", HOME, "room", "A-101");
        check("people: the same email is refused", put("a1", "users", person) == 400);
        person.put("email", "new.student@example.com");
        check("people: admin adds a student", put("a1", "users", person) == 200);
        check("people: the new student can sign in", send("POST", "/api/login", null,
                map("email", "new.student@example.com", "role", "Student")).statusCode() == 200);
        check("menu: a day needs all meals", put("a1", "menu",
                map("id", "Monday", "meals", map("Lunch", "Rice"))) == 400);
        check("hostel: capacity must be a number", put("a1", "hostels", map("id", "h9", "name", "X",
                "location", "Y", "capacity", "many")) == 400);
    }

    private static void webTests() throws Exception {
        check("web: broken JSON gives 400", raw("PUT", "/api/records/notices/x", "a1", "{") == 400);
        check("web: unknown section gives 400", put("a1", "nothing", map("id", "x")) == 400);
        check("web: too large gives 400", raw("PUT", "/api/records/notices/x", "a1",
                "{\"a\":\"" + "x".repeat(1_100_000) + "\"}") == 400);
        HttpResponse<String> secret = send("GET", "/..%2f..%2fpom.xml", null, null);
        check("web: no file outside the website folder", !secret.body().contains("package"));
    }

    // ---- helpers ----

    private static Map<String, Object> request(String id) {
        return map("id", id, "student", "Aarav Mehta", "room", "B-204", "hostel", HOME,
                "createdAt", "2026-12-23T05:00:00Z");
    }

    private static int put(String user, String section, Map<String, Object> item) throws Exception {
        return send("PUT", "/api/records/" + section + "/" + item.get("id"), user, item)
                .statusCode();
    }

    private static int delete(String user, String path) throws Exception {
        return send("DELETE", "/api/records/" + path, user, null).statusCode();
    }

    private static int raw(String method, String path, String user, String body) throws Exception {
        return CLIENT.send(HttpRequest.newBuilder(URI.create(base + path)).header("X-User-Id", user)
                .method(method, HttpRequest.BodyPublishers.ofString(body)).build(),
                HttpResponse.BodyHandlers.ofString()).statusCode();
    }

    private static HttpResponse<String> send(String method, String path, String user, Object body)
            throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create(base + path));
        if (user != null) {
            request.header("X-User-Id", user);
        }
        request.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(Json.write(body)));
        return CLIENT.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    @SuppressWarnings("unchecked")
    private static List<Map<String, Object>> list(String user, String section) throws Exception {
        return (List<Map<String, Object>>) Json.parseObject(
                send("GET", "/api/state", user, null).body()).get(section);
    }

    private static Map<String, Object> find(String user, String section, String id)
            throws Exception {
        for (Map<String, Object> item : list(user, section)) {
            if (item.get("id").equals(id)) {
                return item;
            }
        }
        return null;
    }

    private static Map<String, Object> map(Object... pairs) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) {
            map.put((String) pairs[i], pairs[i + 1]);
        }
        return map;
    }

    private static void check(String name, boolean correct) {
        if (correct) {
            passed++;
        } else {
            failed++;
            System.out.println("FAILED: " + name);
        }
    }
}
