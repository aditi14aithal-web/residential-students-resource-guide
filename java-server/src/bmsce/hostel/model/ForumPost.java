package bmsce.hostel.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

public class ForumPost extends Entity {
    private static final int MAX_REPLIES = 200;

    private final String author;
    private final String category;
    private final String title;
    private final String body;
    private final Instant createdAt;
    private final List<String> replies;

    public ForumPost(Fields fields) {
        super(fields);
        author = fields.text("author", 80);
        category = fields.text("category", 40);
        title = fields.text("title", 120);
        body = fields.text("body", 1000);
        createdAt = fields.time("createdAt");
        List<String> list = new ArrayList<>();
        if (fields.raw("replies") instanceof List) {
            for (Object reply : (List<?>) fields.raw("replies")) {
                String text = String.valueOf(reply).trim();
                if (text.isEmpty() || text.length() > 500) {
                    throw new ValidationException("A reply must have from 1 to 500 characters");
                }
                list.add(text);
            }
        }
        if (list.size() > MAX_REPLIES) {
            throw new ValidationException("This discussion is full");
        }
        replies = Collections.unmodifiableList(list);
    }

    public String getAuthor() {
        return author;
    }

    /** True when the only change is one more reply at the end. */
    public boolean onlyAddsReply(ForumPost old) {
        int before = old.replies.size();
        return replies.size() == before + 1 && replies.subList(0, before).equals(old.replies)
                && title.equals(old.title) && body.equals(old.body)
                && author.equals(old.author) && category.equals(old.category)
                && createdAt.equals(old.createdAt);
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("author", author);
        out.put("category", category);
        out.put("title", title);
        out.put("body", body);
        out.put("createdAt", createdAt.toString());
        out.put("replies", replies);
    }
}
