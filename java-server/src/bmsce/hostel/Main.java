package bmsce.hostel;

import bmsce.hostel.json.Json;
import bmsce.hostel.service.DemoData;
import bmsce.hostel.service.HostelService;
import bmsce.hostel.web.ApiServer;

import java.io.IOException;
import java.net.BindException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Starts the hostel server.
 * No option: only this computer can open the website.
 * --lan: other devices on the same Wi-Fi can open it too.
 * --export FILE: writes the sample data for the online version.
 */
public final class Main {
    private static final int PORT = 5001;

    private Main() {
    }

    public static void main(String[] args) throws IOException {
        if (args.length == 2 && args[0].equals("--export")) {
            export(Paths.get(args[1]));
            return;
        }
        InetSocketAddress address = Arrays.asList(args).contains("--lan")
                ? new InetSocketAddress(PORT)
                : new InetSocketAddress(InetAddress.getLoopbackAddress(), PORT);
        try {
            HostelService service = new HostelService(Paths.get("hostel-data"));
            new ApiServer(address, service, Paths.get("dist")).start();
            System.out.println("Hostel server: http://localhost:" + PORT);
            System.out.println("Press Ctrl+C to stop.");
        } catch (BindException reason) {
            System.err.println("Port " + PORT + " is in use. Stop the other server first.");
            System.exit(1);
        }
    }

    private static void export(Path file) throws IOException {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("baseDate", LocalDate.now(DemoData.INDIA).toString());
        data.putAll(DemoData.create());
        Files.write(file, Json.write(data).getBytes(StandardCharsets.UTF_8));
        System.out.println("Saved " + file);
    }
}
