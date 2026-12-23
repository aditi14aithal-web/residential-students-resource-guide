package bmsce.hostel.model;

import java.util.Locale;
import java.util.Map;

/** A user of the portal. Each role decides what it can see and change. */
public abstract class Person extends Entity {
    private final String name;
    private final String email;
    private final String hostel;
    private final String room;

    protected Person(Fields fields) {
        super(fields);
        name = fields.text("name", 80);
        email = fields.text("email", 120).toLowerCase(Locale.ROOT);
        hostel = fields.text("hostel", 80);
        room = fields.optional("room", 40);
        if (!email.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) {
            throw new ValidationException("The email address is not correct");
        }
    }

    /** Makes the correct object for the role in the data. */
    public static Person from(Fields fields) {
        switch (Role.of(fields.text("role", 20))) {
            case WARDEN:
                return new Warden(fields);
            case ADMIN:
                return new Admin(fields);
            default:
                return new Student(fields);
        }
    }

    public abstract Role getRole();

    public abstract boolean canSee(Entity item);

    /** previous is null when the item is new. */
    public abstract boolean canSave(Entity item, Entity previous);

    public boolean canDelete(Entity item) {
        return false;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getHostel() {
        return hostel;
    }

    public String getRoom() {
        return room;
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("name", name);
        out.put("email", email);
        out.put("role", getRole().getLabel());
        out.put("hostel", hostel);
        out.put("room", room);
    }
}
