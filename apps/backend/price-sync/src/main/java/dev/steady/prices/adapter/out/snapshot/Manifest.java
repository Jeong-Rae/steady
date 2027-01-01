package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.adapter.out.snapshot.ObjectStore.File;
import java.util.Map;
import java.util.TreeMap;
import tools.jackson.databind.json.JsonMapper;

record Manifest(int schemaVersion, Map<String, Entry> files) {
    static final String PATH = "prices/manifest.json";
    private static final File ABSENT = new File(0, "");
    private static final JsonMapper JSON = JsonMapper.builder().build();

    record Entry(String generation, String firstDate, String lastDate, int rowCount) {}

    record Document(String text, String firstDate, String lastDate, int rowCount) {
        static Document csv(String text) {
            var rows = text.lines().skip(1).toList();
            return new Document(text, rows.getFirst().substring(0, 10), rows.getLast().substring(0, 10), rows.size());
        }
    }

    static void publish(ObjectStore store, Map<String, File> existing, Map<String, Document> output) {
        var previous = existing.getOrDefault(PATH, ABSENT);
        if (previous.generation() != 0) {
            var manifest = JSON.readValue(previous.content(), Manifest.class);
            if (manifest.schemaVersion != 1 || manifest.files.isEmpty()
                    || !existing.keySet().containsAll(manifest.files.keySet())
                    || !output.keySet().containsAll(
                    manifest.files.keySet().stream().filter(path -> !path.contains("/raw/")).toList())) {
                throw new IllegalStateException("기존 Manifest의 형식과 종목을 확인하세요.");
            }
        }
        var entries = new TreeMap<String, Entry>();
        output.forEach((path, document) -> {
            var old = existing.getOrDefault(path, ABSENT);
            var generation = document.text().equals(old.content()) ? old.generation()
                    : store.put(path, old.generation(), document.text());
            entries.put(path, new Entry(Long.toString(generation), document.firstDate(), document.lastDate(),
                    document.rowCount()));
        });
        var content = JSON.writeValueAsString(new Manifest(1, entries));
        if (!content.equals(previous.content())) store.put(PATH, previous.generation(), content);
    }
}
