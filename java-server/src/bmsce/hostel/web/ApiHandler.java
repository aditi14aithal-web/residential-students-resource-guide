package bmsce.hostel.web;

import bmsce.hostel.json.Json;
import bmsce.hostel.model.AccessDeniedException;
import bmsce.hostel.model.ValidationException;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;

/** Does the common work of each API address. A subclass gives only the answer. */
public abstract class ApiHandler implements HttpHandler {
    private static final int MAX_BODY = 1_000_000;

    protected abstract Object answer(HttpExchange exchange) throws IOException;

    @Override
    public final void handle(HttpExchange exchange) throws IOException {
        try {
            send(exchange, 200, answer(exchange));
        } catch (AccessDeniedException reason) {
            send(exchange, 403, error(reason.getMessage()));
        } catch (ValidationException reason) {
            send(exchange, 400, error(reason.getMessage()));
        } catch (IllegalArgumentException reason) {
            send(exchange, 400, error("The request is not correct JSON"));
        } catch (IOException | RuntimeException reason) {
            System.err.println("Request failed: " + reason);
            send(exchange, 500, error("The server could not save the data"));
        } finally {
            exchange.close();
        }
    }

    protected static Map<String, Object> readBody(HttpExchange exchange) throws IOException {
        try (InputStream in = exchange.getRequestBody()) {
            byte[] bytes = in.readNBytes(MAX_BODY + 1);
            if (bytes.length > MAX_BODY) {
                // Read the rest, or the browser sees a broken connection and not the message.
                in.readNBytes(MAX_BODY * 10);
                throw new ValidationException("The request is too large");
            }
            return Json.parseObject(new String(bytes, StandardCharsets.UTF_8));
        }
    }

    protected static void needMethod(HttpExchange exchange, String method) {
        if (!exchange.getRequestMethod().equals(method)) {
            throw new ValidationException("Use " + method + " for this address");
        }
    }

    private static Map<String, Object> error(String message) {
        return Collections.singletonMap("error", message);
    }

    private static void send(HttpExchange exchange, int code, Object value) throws IOException {
        byte[] bytes = Json.write(value).getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(code, bytes.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }
}
