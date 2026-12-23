package bmsce.hostel.model;

import java.time.LocalDate;
import java.util.Map;

public class LeaveRequest extends ServiceRequest {
    public enum Status {
        PENDING("Pending"), APPROVED("Approved"), REJECTED("Rejected");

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
            throw new ValidationException("Unknown leave status: " + label);
        }
    }

    private final String destination;
    private final String reason;
    private final LocalDate start;
    private final LocalDate end;
    private final Status status;
    private final String remarks;

    public LeaveRequest(Fields fields) {
        super(fields);
        destination = fields.text("destination", 80);
        reason = fields.text("reason", 500);
        start = fields.date("start");
        end = fields.date("end");
        status = Status.of(fields.text("status", 20));
        remarks = fields.optional("remarks", 500);
        if (end.isBefore(start)) {
            throw new ValidationException("The return date must not be before the start date");
        }
    }

    @Override
    public boolean isOpen() {
        return status == Status.PENDING;
    }

    @Override
    public boolean isNew() {
        return status == Status.PENDING && remarks.isEmpty();
    }

    @Override
    public void checkChange(Entity previous) {
        super.checkChange(previous);
        LeaveRequest old = (LeaveRequest) previous;
        if (!start.equals(old.start) || !end.equals(old.end)) {
            throw new ValidationException("The dates of a leave request cannot change");
        }
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        super.writeFields(out);
        out.put("destination", destination);
        out.put("reason", reason);
        out.put("start", start.toString());
        out.put("end", end.toString());
        out.put("status", status.label);
        out.put("remarks", remarks);
    }
}
