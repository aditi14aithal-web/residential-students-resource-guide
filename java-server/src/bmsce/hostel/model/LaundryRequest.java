package bmsce.hostel.model;

import java.time.LocalDate;
import java.util.Map;

public class LaundryRequest extends ServiceRequest {
    /** The order of the constants is the order of the work. */
    public enum Status {
        REQUESTED("Requested"), COLLECTED("Collected"), PROCESSING("Processing"),
        DELIVERED("Delivered");

        private final String label;

        Status(String label) {
            this.label = label;
        }

        boolean canMoveTo(Status next) {
            return next.ordinal() >= ordinal();
        }

        static Status of(String label) {
            for (Status status : values()) {
                if (status.label.equals(label)) {
                    return status;
                }
            }
            throw new ValidationException("Unknown laundry status: " + label);
        }
    }

    private final String type;
    private final int quantity;
    private final LocalDate collection;
    private final Status status;

    public LaundryRequest(Fields fields) {
        super(fields);
        type = fields.text("type", 40);
        quantity = fields.number("quantity", 1, 40);
        collection = fields.date("collection");
        status = Status.of(fields.text("status", 20));
    }

    @Override
    public boolean isOpen() {
        return status != Status.DELIVERED;
    }

    @Override
    public boolean isNew() {
        return status == Status.REQUESTED;
    }

    @Override
    public void checkChange(Entity previous) {
        super.checkChange(previous);
        if (!((LaundryRequest) previous).status.canMoveTo(status)) {
            throw new ValidationException("The laundry status can only move forward");
        }
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        super.writeFields(out);
        out.put("type", type);
        out.put("quantity", quantity);
        out.put("collection", collection.toString());
        out.put("status", status.label);
    }
}
