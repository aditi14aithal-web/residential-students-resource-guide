package bmsce.hostel.model;

import java.util.LinkedHashMap;
import java.util.Map;

/** The base of each object that the server keeps. */
public abstract class Entity {
    private final String id;

    protected Entity(Fields fields) {
        this.id = fields.text("id", 40);
    }

    public final String getId() {
        return id;
    }

    /** Each class writes its own fields. */
    protected abstract void writeFields(Map<String, Object> out);

    /** The order of the steps is the same for all classes, so this method is final. */
    public final Map<String, Object> toMap() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", id);
        writeFields(out);
        return out;
    }

    /** Compares the new version with the old one. A class with more rules overrides this. */
    public void checkChange(Entity previous) {
        if (!previous.getClass().equals(getClass()) || !previous.getId().equals(id)) {
            throw new ValidationException("The record does not agree with the old version");
        }
    }
}
