package bmsce.hostel.model;

/** Looks after one hostel and answers its requests. */
public class Warden extends Person {
    public Warden(Fields fields) {
        super(fields);
    }

    @Override
    public Role getRole() {
        return Role.WARDEN;
    }

    @Override
    public boolean canSee(Entity item) {
        if (item instanceof ServiceRequest) {
            return ((ServiceRequest) item).getHostel().equals(getHostel());
        }
        if (item instanceof Person) {
            return ((Person) item).getHostel().equals(getHostel());
        }
        return true;
    }

    @Override
    public boolean canSave(Entity item, Entity previous) {
        return item instanceof ServiceRequest && previous != null
                && canSee(previous) && canSee(item);
    }
}
