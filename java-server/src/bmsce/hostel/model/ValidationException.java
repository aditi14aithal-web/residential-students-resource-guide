package bmsce.hostel.model;

/** The data does not follow a rule of the hostel. The website shows the message. */
public class ValidationException extends RuntimeException {
    private static final long serialVersionUID = 1L;

    public ValidationException(String message) {
        super(message);
    }
}
