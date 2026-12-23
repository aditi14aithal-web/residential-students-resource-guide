package bmsce.hostel.model;

public enum Role {
    STUDENT("Student"), WARDEN("Warden"), ADMIN("Admin");

    private final String label;

    Role(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static Role of(String label) {
        for (Role role : values()) {
            if (role.label.equals(label)) {
                return role;
            }
        }
        throw new ValidationException("Unknown role: " + label);
    }
}
