package bmsce.hostel.model;

import java.util.Map;

public class Complaint extends ServiceRequest {
    /** The three steps of a complaint. */
    public enum Status {
        PENDING("Pending"), IN_PROGRESS("In Progress"), RESOLVED("Resolved");

        private final String label;

        Status(String label) {
            this.label = label;
        }

        static Status of(String label) {
            for (Status status : values()) {
                if (status.label.equals(label)) {
                    return status;
                }
            }
            throw new ValidationException("Unknown complaint status: " + label);
        }
    }

    private static final int MAX_PHOTO = 700_000;

    private final String title;
    private final String category;
    private final String description;
    private final String reply;
    private final String attachment;
    private final Status status;

    public Complaint(Fields fields) {
        super(fields);
        title = fields.text("title", 120);
        category = fields.text("category", 40);
        description = fields.text("description", 1000);
        reply = fields.optional("reply", 500);
        attachment = fields.optional("attachment", MAX_PHOTO);
        status = Status.of(fields.text("status", 20));
        if (!attachment.isEmpty() && !attachment.startsWith("data:image/")) {
            throw new ValidationException("The attachment must be an image");
        }
    }

    @Override
    public boolean isOpen() {
        return status != Status.RESOLVED;
    }

    @Override
    public boolean isNew() {
        return status == Status.PENDING && reply.isEmpty();
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        super.writeFields(out);
        out.put("title", title);
        out.put("category", category);
        out.put("description", description);
        out.put("status", status.label);
        out.put("reply", reply);
        if (!attachment.isEmpty()) {
            out.put("attachment", attachment);
        }
    }
}
