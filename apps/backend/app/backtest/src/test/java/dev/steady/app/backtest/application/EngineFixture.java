package dev.steady.app.backtest.application;

import static java.nio.charset.StandardCharsets.UTF_8;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetSocketAddress;
import tools.jackson.databind.json.JsonMapper;

final class EngineFixture implements AutoCloseable {
    private final JsonMapper json = new JsonMapper();
    private final HttpServer server;

    EngineFixture() {
        try {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        } catch (IOException error) {
            throw new UncheckedIOException(error);
        }
        server.createContext("/simulations", this::simulate);
        server.start();
    }

    String url() {
        return "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @Override
    public void close() {
        server.stop(0);
    }

    private void simulate(HttpExchange exchange) throws IOException {
        try (exchange) {
            var request = json.readTree(exchange.getRequestBody());
            if (!"POST".equals(exchange.getRequestMethod())
                    || !"/simulations".equals(exchange.getRequestURI().getPath())
                    || !"005930".equals(request.required("symbol").asString())
                    || !"2024-04-22".equals(request.required("start").asString())
                    || !"2024-04-22".equals(request.required("end").asString())
                    || request.required("initialCash").asLong() != 100) {
                exchange.sendResponseHeaders(400, -1);
                return;
            }
            var strategy = request.required("strategy").asString();
            if ("BUY_AND_HOLD".equals(strategy)) {
                respond(exchange, 200, "application/json", """
                        {"symbol":"005930","currency":"KRW","finalEquity":120,
                         "cumulativeReturn":0.2,"maxDrawdown":0,
                         "series":[{"candle":{"date":"2024-04-22","open":10,"high":12,
                         "low":10,"close":12,"volume":100,"sharesPerOldShare":1},"equity":120}],
                         "fills":[{"date":"2024-04-22","side":"BUY","price":10,"quantity":10}]}
                        """);
            } else if ("SMA_CROSSOVER".equals(strategy)
                    && request.required("shortPeriod").asInt() == 5
                    && request.required("longPeriod").asInt() == 20) {
                respond(exchange, 422, "application/problem+json", """
                        {"status":422,"code":"INSUFFICIENT_WARMUP","detail":"선행 일봉 부족"}
                        """);
            } else {
                exchange.sendResponseHeaders(400, -1);
            }
        }
    }

    private void respond(HttpExchange exchange, int status, String contentType, String body) throws IOException {
        var bytes = body.getBytes(UTF_8);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }
}
