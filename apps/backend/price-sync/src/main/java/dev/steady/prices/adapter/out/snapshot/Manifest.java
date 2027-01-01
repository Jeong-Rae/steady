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
        boolean hasPreviousManifest = previous.generation() != 0;
        if (hasPreviousManifest) {
            var manifest = JSON.readValue(previous.content(), Manifest.class);
            manifest.validatePublication(existing, output);
        }
        var entries = new TreeMap<String, Entry>();
        output.forEach((path, document) -> {
            var old = existing.getOrDefault(path, ABSENT);
            boolean isUnchanged = document.text().equals(old.content());
            var generation = isUnchanged ? old.generation()
                    : store.put(path, old.generation(), document.text());
            entries.put(path, new Entry(Long.toString(generation), document.firstDate(), document.lastDate(),
                    document.rowCount()));
        });
        var content = JSON.writeValueAsString(new Manifest(1, entries));
        boolean shouldPublish = !content.equals(previous.content());
        if (shouldPublish) store.put(PATH, previous.generation(), content);
    }

    private void validatePublication(Map<String, File> existing, Map<String, Document> output) {
        boolean isSupportedSchema = schemaVersion == 1;
        boolean hasFileEntries = files != null && !files.isEmpty();
        boolean isValidManifest = isSupportedSchema && hasFileEntries;
        if (!isValidManifest) {
            throw new IllegalStateException("기존 Manifest의 형식을 확인하세요.");
        }

        boolean hasPublishedFiles = existing.keySet().containsAll(files.keySet());
        // 보관 기간이 지난 연도별 원주가는 다음 게시본에서 제외할 수 있다.
        var requiredPaths = files.keySet().stream().filter(path -> !path.contains("/raw/")).toList();
        boolean retainsRequiredFiles = output.keySet().containsAll(requiredPaths);
        boolean canPublish = hasPublishedFiles && retainsRequiredFiles;
        if (!canPublish) {
            throw new IllegalStateException("기존 Manifest의 게시 파일과 종목을 확인하세요.");
        }
    }
}
