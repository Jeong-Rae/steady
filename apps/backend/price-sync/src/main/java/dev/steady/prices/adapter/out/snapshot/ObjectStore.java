package dev.steady.prices.adapter.out.snapshot;

import java.util.Map;

public interface ObjectStore {
    record File(long generation, String content) {}

    File get(String path);
    Map<String, File> list(String prefix);
    long put(String path, long expectedGeneration, String content);
}
