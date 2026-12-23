package bmsce.hostel.storage;

import bmsce.hostel.model.Entity;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/** A place that keeps objects of one type. The service does not know how it keeps them. */
public interface Repository<T extends Entity> {
    List<T> findAll();

    Optional<T> findById(String id);

    void save(T item) throws IOException;

    boolean delete(String id) throws IOException;
}
