package bmsce.hostel.model;

/** Manages all hostels. */
public class Admin extends Person {
    public Admin(Fields fields) {
        super(fields);
    }

    @Override
    public Role getRole() {
        return Role.ADMIN;
    }

    @Override
    public boolean canSee(Entity item) {
        return true;
    }

    @Override
    public boolean canSave(Entity item, Entity previous) {
        return !(item instanceof ServiceRequest) || previous != null;
    }

    @Override
    public boolean canDelete(Entity item) {
        return item instanceof Notice || item instanceof EventItem;
    }
}
