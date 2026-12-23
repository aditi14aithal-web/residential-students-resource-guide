package bmsce.hostel.web;

import bmsce.hostel.model.Fields;
import bmsce.hostel.model.Person;
import bmsce.hostel.service.HostelService;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Path;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Connects each web address to its handler. */
public class ApiServer {
    private final HttpServer server;
    private final ExecutorService workers = Executors.newFixedThreadPool(8);

    public ApiServer(InetSocketAddress address, HostelService service, Path website)
            throws IOException {
        server = HttpServer.create(address, 0);
        server.setExecutor(workers);
        server.createContext("/api/health", new ApiHandler() {
            @Override
            protected Object answer(HttpExchange exchange) {
                return Collections.singletonMap("status", "ok");
            }
        });
        server.createContext("/api/summary", new ApiHandler() {
            @Override
            protected Object answer(HttpExchange exchange) {
                return service.summary();
            }
        });
        server.createContext("/api/login", new ApiHandler() {
            @Override
            protected Object answer(HttpExchange exchange) throws IOException {
                needMethod(exchange, "POST");
                Fields fields = new Fields(readBody(exchange));
                return service.signIn(fields.text("email", 120), fields.text("role", 20)).toMap();
            }
        });
        server.createContext("/api/state", new ApiHandler() {
            @Override
            protected Object answer(HttpExchange exchange) {
                needMethod(exchange, "GET");
                Person user = service.user(exchange.getRequestHeaders().getFirst("X-User-Id"));
                return service.stateFor(user);
            }
        });
        server.createContext("/api/records", new RecordHandler(service));
        server.createContext("/", new WebsiteHandler(website));
    }

    public void start() {
        server.start();
    }

    public void stop() {
        server.stop(0);
        workers.shutdownNow();
    }

    public int getPort() {
        return server.getAddress().getPort();
    }
}
