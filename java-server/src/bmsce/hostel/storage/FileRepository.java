package bmsce.hostel.storage;

import bmsce.hostel.json.Json;
import bmsce.hostel.model.Entity;
import bmsce.hostel.model.Fields;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;

/** Keeps the objects in memory and writes them to one JSON file after each change. */
public class FileRepository<T extends Entity> implements Repository<T> {
    private final Path file;
    private final Map<String, T> items = new LinkedHashMap<>();

    @SuppressWarnings("unchecked")
    public FileRepository(Path file, Function<Fields, T> maker) throws IOException {
        this.file = file;
        if (Files.exists(file)) {
            Object list = Json.parse(new String(Files.readAllBytes(file), StandardCharsets.UTF_8));
            for (Object value : (List<Object>) list) {
                T item = maker.apply(new Fields((Map<String, Object>) value));
                items.put(item.getId(), item);
            }
        }
    }

    @Override
    public synchronized List<T> findAll() {
        return new ArrayList<>(items.values());
    }

    @Override
    public synchronized Optional<T> findById(String id) {
        return Optional.ofNullable(items.get(id));
    }

    @Override
    public synchronized void save(T item) throws IOException {
        T old = items.put(item.getId(), item);
        try {
            writeFile();
        } catch (IOException reason) {
            // The file still has the old data, so the memory must agree with it.
            if (old == null) {
                items.remove(item.getId());
            } else {
                items.put(item.getId(), old);
            }
            throw reason;
        }
    }

    public synchronized void saveAll(Collection<? extends T> all) throws IOException {
        for (T item : all) {
            items.put(item.getId(), item);
        }
        writeFile();
    }

    @Override
    public synchronized boolean delete(String id) throws IOException {
        T old = items.remove(id);
        if (old == null) {
            return false;
        }
        try {
            writeFile();
        } catch (IOException reason) {
            items.put(id, old);
            throw reason;
        }
        return true;
    }

    /** Writes a second file first, so a power cut cannot damage the data. */
    private void writeFile() throws IOException {
        StringBuilder out = new StringBuilder("[\n");
        String mark = "";
        for (T item : items.values()) {
            out.append(mark).append(Json.write(item.toMap()));
            mark = ",\n";
        }
        out.append("\n]\n");
        Files.createDirectories(file.toAbsolutePath().getParent());
        Path temporary = file.resolveSibling(file.getFileName() + ".tmp");
        Files.write(temporary, out.toString().getBytes(StandardCharsets.UTF_8));
        Files.move(temporary, file, StandardCopyOption.REPLACE_EXISTING);
    }
}
