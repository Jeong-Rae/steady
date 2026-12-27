package dev.steady.app.backtest.adapter.in.web;

import jakarta.servlet.http.HttpServletResponse;
import java.io.InterruptedIOException;
import java.time.Duration;
import java.util.Iterator;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;
import tools.jackson.core.StreamWriteFeature;
import tools.jackson.databind.ObjectWriter;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
final class NdjsonStream {
    private final ObjectWriter writer;

    NdjsonStream(JsonMapper json) {
        writer = json.writer()
                .without(SerializationFeature.INDENT_OUTPUT, SerializationFeature.FLUSH_AFTER_WRITE_VALUE)
                .without(StreamWriteFeature.AUTO_CLOSE_TARGET)
                .withRootValueSeparator("");
    }

    StreamingResponseBody write(HttpServletResponse response, Iterator<?> records, Duration interval) {
        response.setContentType(MediaType.APPLICATION_NDJSON_VALUE);
        return output -> {
            try (var generator = writer.createGenerator(output)) {
                while (records.hasNext()) {
                    writer.writeValue(generator, records.next());
                    generator.writeRaw('\n');
                    generator.flush();
                    response.flushBuffer();
                    if (records.hasNext()) {
                        Thread.sleep(interval);
                    }
                }
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
                throw new InterruptedIOException();
            }
        };
    }
}
