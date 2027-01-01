package dev.steady.prices.application.sync;

import dev.steady.prices.application.port.out.MarketStore;
import dev.steady.prices.application.port.out.MarketStore.File;
import java.util.Map;
import java.util.TreeMap;
import tools.jackson.databind.json.JsonMapper;

record Manifest(int schemaVersion, Map<String, Entry> files) {
    private static final String PATH = "prices/manifest.json";
    private static final File ABSENT = new File(0, "");
    private static final JsonMapper JSON = JsonMapper.builder().build();

    record Entry(String generation, String firstDate, String lastDate, int rowCount) {}

    static void checkFiles(Map<String, File> existing) {
        var file = existing.get(PATH);
        if (file == null) return;
        var manifest = JSON.readValue(file.content(), Manifest.class);
        if (manifest.schemaVersion != 1 || manifest.files.isEmpty()
                || !existing.keySet().containsAll(manifest.files.keySet())) {
            throw new IllegalStateException("Manifest 형식과 게시 파일을 확인하세요.");
        }
    }

    static void publish(MarketStore store, Map<String, File> existing, Map<String, String> output) {
        var previous = existing.getOrDefault(PATH, ABSENT);
        if (previous.generation() != 0) {
            var manifest = JSON.readValue(previous.content(), Manifest.class);
            if (!output.keySet().containsAll(
                    manifest.files.keySet().stream().filter(path -> !path.contains("/raw/")).toList())) {
                throw new IllegalStateException("기존 Manifest의 형식과 종목을 확인하세요.");
            }
        }
        var entries = new TreeMap<String, Entry>();
        output.forEach((path, text) -> {
            var old = existing.getOrDefault(path, ABSENT);
            var generation = text.equals(old.content()) ? old.generation() : store.put(path, old.generation(), text);
            var rows = text.lines().skip(1).toList();
            entries.put(path, new Entry(Long.toString(generation), rows.getFirst().substring(0, 10),
                    rows.getLast().substring(0, 10), rows.size()));
        });
        var content = JSON.writeValueAsString(new Manifest(1, entries));
        if (!content.equals(previous.content())) store.put(PATH, previous.generation(), content);
    }
}
