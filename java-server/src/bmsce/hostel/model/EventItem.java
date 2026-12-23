package bmsce.hostel.model;

import java.time.LocalDate;
import java.util.Map;

public class EventItem extends Entity {
    private final String title;
    private final LocalDate date;
    private final String time;
    private final String location;
    private final String description;

    public EventItem(Fields fields) {
        super(fields);
        title = fields.text("title", 120);
        date = fields.date("date");
        time = fields.text("time", 5);
        location = fields.text("location", 80);
        description = fields.text("description", 1000);
        if (!time.matches("([01]\\d|2[0-3]):[0-5]\\d")) {
            throw new ValidationException("The time must be from 00:00 to 23:59");
        }
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("title", title);
        out.put("date", date.toString());
        out.put("time", time);
        out.put("location", location);
        out.put("description", description);
    }
}
