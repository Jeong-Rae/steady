package dev.steady.app.backtest.application;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.InetSocketAddress;
import java.util.List;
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
            var symbol = request.required("symbol").asString();
            if (!"POST".equals(exchange.getRequestMethod())
                    || !"/simulations".equals(exchange.getRequestURI().getPath())
                    || !"2024-04-22".equals(request.required("start").asString())
                    || !"2024-04-22".equals(request.required("end").asString())
                    || request.required("initialCash").asLong() != 100) {
                exchange.sendResponseHeaders(400, -1);
                return;
            }
            if (!"005930".equals(symbol) && !"VTI".equals(symbol)) {
                respond(exchange, 400, "application/problem+json",
                        new Problem(400, "UNSUPPORTED_SYMBOL", "지원하지 않는 종목입니다."));
                return;
            }
            var currency = "005930".equals(symbol) ? "KRW" : "USD";
            var strategy = request.required("strategy").asString();
            if ("BUY_AND_HOLD".equals(strategy)) {
                var candle = new Price("2024-04-22", "10", "12", "10", "12", 100, 1);
                if ("WEEKLY".equals(request.at("/recurringContribution/frequency").asString(""))) {
                    var point = new Point(candle, "220", "4", "200", 0);
                    var fill = new Trade(candle.date(), "BUY", "12", 8);
                    respond(exchange, 200, "application/json",
                            new Result(symbol, currency, new Rate(candle.date(), 1375), "220", 0.1, 0, List.of(point),
                                    List.of(new Trade(candle.date(), "BUY", "10", 10), fill)));
                    return;
                }
                var point = new Point(candle, "120", "0", "100", 0);
                var fill = new Trade(candle.date(), "BUY", "10", 10);
                respond(exchange, 200, "application/json",
                        new Result(symbol, currency, new Rate(candle.date(), 1375), "120", 0.2, 0, List.of(point), List.of(fill)));
            } else if ("SMA_CROSSOVER".equals(strategy)
                    && request.required("shortPeriod").asInt() == 5
                    && request.required("longPeriod").asInt() == 20) {
                respond(exchange, 422, "application/problem+json",
                        new Problem(422, "INSUFFICIENT_WARMUP", "선행 일봉 부족"));
            } else {
                exchange.sendResponseHeaders(400, -1);
            }
        }
    }

    private void respond(HttpExchange exchange, int status, String contentType, Object body) throws IOException {
        var bytes = json.writeValueAsBytes(body);
        exchange.getResponseHeaders().set("Content-Type", contentType);
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }

    private record Rate(String date, int wonPerDollar) {}

    private record Result(String symbol, String currency, Rate closingRate, String finalEquity, double cumulativeReturn,
                          double maxDrawdown, List<Point> series, List<Trade> fills) {}

    private record Point(Price candle, String equity, String cash, String totalContributed, double maxDrawdown) {}

    private record Price(String date, String open, String high, String low, String close, long volume,
                         long sharesPerOldShare) {}

    private record Trade(String date, String side, String price, long quantity) {}

    private record Problem(int status, String code, String detail) {}
}
