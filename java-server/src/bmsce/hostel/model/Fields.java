package bmsce.hostel.model;

import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

/** Reads the values of a JSON object and checks each one. */
public final class Fields {
    private final Map<String, Object> values;

    public Fields(Map<String, Object> values) {
        this.values = values;
    }

    public String text(String name, int maxLength) {
        String value = optional(name, maxLength);
        if (value.isEmpty()) {
            throw new ValidationException("Please fill in: " + name);
        }
        return value;
    }

    public String optional(String name, int maxLength) {
        Object value = values.get(name);
        String text = value == null ? "" : value.toString().trim();
        if (text.length() > maxLength) {
            throw new ValidationException(name + " is too long (maximum " + maxLength + ")");
        }
        return text;
    }

    public int number(String name, int min, int max) {
        Object value = values.get(name);
        if (!(value instanceof Number)) {
            throw new ValidationException(name + " must be a number");
        }
        double number = ((Number) value).doubleValue();
        if (number != Math.rint(number) || number < min || number > max) {
            throw new ValidationException(name + " must be from " + min + " to " + max);
        }
        return (int) number;
    }

    public boolean flag(String name) {
        return Boolean.TRUE.equals(values.get(name));
    }

    public LocalDate date(String name) {
        try {
            return LocalDate.parse(text(name, 10));
        } catch (DateTimeException reason) {
            throw new ValidationException(name + " is not a correct date");
        }
    }

    public Instant time(String name) {
        try {
            return Instant.parse(text(name, 40));
        } catch (DateTimeException reason) {
            throw new ValidationException(name + " is not a correct time");
        }
    }

    public Object raw(String name) {
        return values.get(name);
    }
}
