package bmsce.hostel.web;

import bmsce.hostel.model.Person;
import bmsce.hostel.model.ValidationException;
import bmsce.hostel.service.HostelService;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.Collections;

/** PUT and DELETE for one record: /api/records/{section}/{id} */
class RecordHandler extends ApiHandler {
    private final HostelService service;

    RecordHandler(HostelService service) {
        this.service = service;
    }

    @Override
    protected Object answer(HttpExchange exchange) throws IOException {
        String[] parts = exchange.getRequestURI().getPath().split("/");
        if (parts.length != 5) {
            throw new ValidationException("Use /api/records/{section}/{id}");
        }
        Person user = service.user(exchange.getRequestHeaders().getFirst("X-User-Id"));
        switch (exchange.getRequestMethod()) {
            case "PUT":
                return service.save(user, parts[3], parts[4], readBody(exchange));
            case "DELETE":
                service.delete(user, parts[3], parts[4]);
                return Collections.singletonMap("deleted", true);
            default:
                throw new ValidationException("Use PUT or DELETE for this address");
        }
    }
}
