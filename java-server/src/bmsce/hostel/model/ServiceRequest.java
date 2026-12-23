package bmsce.hostel.model;

import java.time.Instant;
import java.util.Map;

/** The common part of a complaint, a leave request and a laundry request. */
public abstract class ServiceRequest extends Entity {
    private final String student;
    private final String room;
    private final String hostel;
    private final Instant createdAt;

    protected ServiceRequest(Fields fields) {
        super(fields);
        student = fields.text("student", 80);
        room = fields.text("room", 40);
        hostel = fields.text("hostel", 80);
        createdAt = fields.time("createdAt");
    }

    /** True while the hostel team must still do something. */
    public abstract boolean isOpen();

    /** True when the request has its first status. */
    public abstract boolean isNew();

    public final boolean belongsTo(Person person) {
        return student.equals(person.getName()) && hostel.equals(person.getHostel());
    }

    @Override
    public void checkChange(Entity previous) {
        super.checkChange(previous);
        ServiceRequest old = (ServiceRequest) previous;
        if (!student.equals(old.student) || !hostel.equals(old.hostel)
                || !createdAt.equals(old.createdAt)) {
            throw new ValidationException("The owner and the time of a request cannot change");
        }
    }

    public String getStudent() {
        return student;
    }

    public String getHostel() {
        return hostel;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("student", student);
        out.put("room", room);
        out.put("hostel", hostel);
        out.put("createdAt", createdAt.toString());
    }
}
