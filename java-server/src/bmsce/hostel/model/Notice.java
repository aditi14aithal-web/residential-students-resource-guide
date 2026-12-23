package bmsce.hostel.model;

import java.time.Instant;
import java.util.Map;

public class Notice extends Entity {
    private final String title;
    private final String body;
    private final Instant createdAt;
    private final boolean urgent;

    public Notice(Fields fields) {
        super(fields);
        title = fields.text("title", 120);
        body = fields.text("body", 1000);
        createdAt = fields.time("createdAt");
        urgent = fields.flag("urgent");
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("title", title);
        out.put("body", body);
        out.put("createdAt", createdAt.toString());
        out.put("urgent", urgent);
    }
}
