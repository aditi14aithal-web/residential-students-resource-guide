package bmsce.hostel.service;

import bmsce.hostel.model.AccessDeniedException;
import bmsce.hostel.model.Complaint;
import bmsce.hostel.model.Entity;
import bmsce.hostel.model.EventItem;
import bmsce.hostel.model.Fields;
import bmsce.hostel.model.ForumPost;
import bmsce.hostel.model.Hostel;
import bmsce.hostel.model.LaundryRequest;
import bmsce.hostel.model.LeaveRequest;
import bmsce.hostel.model.MenuDay;
import bmsce.hostel.model.Notice;
import bmsce.hostel.model.Person;
import bmsce.hostel.model.Role;
import bmsce.hostel.model.ServiceRequest;
import bmsce.hostel.model.ValidationException;
import bmsce.hostel.storage.FileRepository;

import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/** The rules of the portal. It joins the data, the roles and the checks. */
public class HostelService {

    /** One type of record: how to make it and where to keep it. */
    private static final class Section<T extends Entity> {
        private final Function<Fields, T> maker;
        private final FileRepository<T> store;

        Section(Path folder, String name, Function<Fields, T> maker) throws IOException {
            this.maker = maker;
            this.store = new FileRepository<>(folder.resolve(name + ".json"), maker);
        }

        void fill(List<Map<String, Object>> records) throws IOException {
            List<T> items = new ArrayList<>();
            for (Map<String, Object> record : records) {
                items.add(maker.apply(new Fields(record)));
            }
            store.saveAll(items);
        }

        T save(Person user, String id, Map<String, Object> record) throws IOException {
            T item = maker.apply(new Fields(record));
            if (!item.getId().equals(id)) {
                throw new ValidationException("The id in the address is different");
            }
            T previous = store.findById(id).orElse(null);
            if (!user.canSave(item, previous)) {
                throw new AccessDeniedException(
                        "A " + user.getRole().getLabel() + " cannot do this change");
            }
            if (previous != null) {
                item.checkChange(previous);
            }
            store.save(item);
            return item;
        }

        void delete(Person user, String id) throws IOException {
            T item = store.findById(id)
                    .orElseThrow(() -> new ValidationException("The record does not exist"));
            if (!user.canDelete(item)) {
                throw new AccessDeniedException(
                        "A " + user.getRole().getLabel() + " cannot delete this");
            }
            store.delete(id);
        }
    }

    private final Map<String, Section<?>> sections = new LinkedHashMap<>();
    private final Section<Person> users;

    public HostelService(Path folder) throws IOException {
        users = new Section<>(folder, "users", Person::from);
        sections.put("users", users);
        sections.put("hostels", new Section<>(folder, "hostels", Hostel::new));
        sections.put("complaints", new Section<>(folder, "complaints", Complaint::new));
        sections.put("leaves", new Section<>(folder, "leaves", LeaveRequest::new));
        sections.put("laundry", new Section<>(folder, "laundry", LaundryRequest::new));
        sections.put("notices", new Section<>(folder, "notices", Notice::new));
        sections.put("events", new Section<>(folder, "events", EventItem::new));
        sections.put("posts", new Section<>(folder, "posts", ForumPost::new));
        sections.put("menu", new Section<>(folder, "menu", MenuDay::new));
        if (users.store.findAll().isEmpty()) {
            fill(DemoData.create());
        }
    }

    private void fill(Map<String, List<Map<String, Object>>> data) throws IOException {
        for (Map.Entry<String, List<Map<String, Object>>> entry : data.entrySet()) {
            section(entry.getKey()).fill(entry.getValue());
        }
    }

    private Section<?> section(String name) {
        Section<?> section = sections.get(name);
        if (section == null) {
            throw new ValidationException("Unknown section: " + name);
        }
        return section;
    }

    /** Demo sign-in: it checks the email and the role. It has no real password. */
    public Person signIn(String email, String role) {
        Role wanted = Role.of(role);
        for (Person person : users.store.findAll()) {
            if (person.getEmail().equalsIgnoreCase(email.trim()) && person.getRole() == wanted) {
                return person;
            }
        }
        throw new AccessDeniedException("No " + role + " account has this email address.");
    }

    public Person user(String id) {
        return users.store.findById(id == null ? "" : id)
                .orElseThrow(() -> new AccessDeniedException("Please sign in again."));
    }

    /** Sends only the records that the role can see. */
    public Map<String, Object> stateFor(Person user) {
        Map<String, Object> state = new LinkedHashMap<>();
        for (Map.Entry<String, Section<?>> entry : sections.entrySet()) {
            List<Object> visible = new ArrayList<>();
            for (Entity item : entry.getValue().store.findAll()) {
                if (user.canSee(item)) {
                    visible.add(item.toMap());
                }
            }
            state.put(entry.getKey(), visible);
        }
        return state;
    }

    /** The totals on the sign-in page. */
    public Map<String, Object> summary() {
        int requests = 0;
        int closed = 0;
        int students = 0;
        for (Section<?> section : sections.values()) {
            for (Entity item : section.store.findAll()) {
                if (item instanceof ServiceRequest) {
                    requests++;
                    closed += ((ServiceRequest) item).isOpen() ? 0 : 1;
                } else if (item instanceof Person && ((Person) item).getRole() == Role.STUDENT) {
                    students++;
                }
            }
        }
        Map<String, Object> totals = new LinkedHashMap<>();
        totals.put("students", students);
        totals.put("hostels", section("hostels").store.findAll().size());
        totals.put("closedPercent", requests == 0 ? 0 : Math.round(100.0 * closed / requests));
        return totals;
    }

    public synchronized Map<String, Object> save(Person user, String section, String id,
                                                 Map<String, Object> record) throws IOException {
        if (section.equals("users")) {
            String email = String.valueOf(record.get("email")).trim();
            for (Person person : users.store.findAll()) {
                if (person.getEmail().equalsIgnoreCase(email) && !person.getId().equals(id)) {
                    throw new ValidationException("This email address already has an account");
                }
            }
        }
        return section(section).save(user, id, record).toMap();
    }

    public synchronized void delete(Person user, String section, String id) throws IOException {
        section(section).delete(user, id);
    }
}
