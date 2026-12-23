package bmsce.hostel.model;

/** A resident: sends requests and writes in the forum. */
public class Student extends Person {
    public Student(Fields fields) {
        super(fields);
    }

    @Override
    public Role getRole() {
        return Role.STUDENT;
    }

    @Override
    public boolean canSee(Entity item) {
        if (item instanceof ServiceRequest) {
            return ((ServiceRequest) item).belongsTo(this);
        }
        if (item instanceof Person) {
            Person person = (Person) item;
            return person.getId().equals(getId())
                    || person.getRole() == Role.WARDEN && person.getHostel().equals(getHostel());
        }
        return true;
    }

    @Override
    public boolean canSave(Entity item, Entity previous) {
        if (item instanceof ServiceRequest) {
            ServiceRequest request = (ServiceRequest) item;
            return previous == null && request.belongsTo(this) && request.isNew();
        }
        if (item instanceof ForumPost) {
            ForumPost post = (ForumPost) item;
            return previous == null ? post.getAuthor().equals(getName())
                    : post.onlyAddsReply((ForumPost) previous);
        }
        return false;
    }
}
