package bmsce.hostel.model;

import java.util.LinkedHashMap;
import java.util.Map;

/** The food of one day of the week. The id is the name of the day. */
public class MenuDay extends Entity {
    private static final String[] MEALS = {"Breakfast", "Lunch", "Snacks", "Dinner"};

    private final Map<String, String> meals = new LinkedHashMap<>();

    public MenuDay(Fields fields) {
        super(fields);
        Object raw = fields.raw("meals");
        for (String meal : MEALS) {
            Object dish = raw instanceof Map ? ((Map<?, ?>) raw).get(meal) : null;
            String text = dish == null ? "" : dish.toString().trim();
            if (text.isEmpty() || text.length() > 200) {
                throw new ValidationException(meal + " must have from 1 to 200 characters");
            }
            meals.put(meal, text);
        }
    }

    @Override
    protected void writeFields(Map<String, Object> out) {
        out.put("meals", new LinkedHashMap<>(meals));
    }
}
