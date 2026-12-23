package bmsce.hostel.model;

import java.util.Map;

public class Hostel extends Entity {
    private final String name;
    private final String location;
    private final int capacity;

    public Hostel(Fields fields) {
        super(fields);
        name = fields.text("name", 80);
        location = fields.text("location", 80);
        capacity = fields.number("capacity", 1, 5000);
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("name", name);
        out.put("location", location);
        out.put("capacity", capacity);
    }
}
