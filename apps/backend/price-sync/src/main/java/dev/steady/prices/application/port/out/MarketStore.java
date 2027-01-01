package dev.steady.prices.application.port.out;

import java.util.Map;

public interface MarketStore {
    record File(long generation, String content) {}

    Map<String, File> load();
    long put(String path, long expectedGeneration, String content);
}
