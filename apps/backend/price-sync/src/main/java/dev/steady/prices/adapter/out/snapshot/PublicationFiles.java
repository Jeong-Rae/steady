package dev.steady.prices.adapter.out.snapshot;

import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

final class PublicationFiles {
    private final ObjectStore objects;
    private final Map<String, ObjectStore.File> existing = new HashMap<>();
    private final Map<String, Manifest.Document> pending = new TreeMap<>();

    PublicationFiles(ObjectStore objects) {
        this.objects = objects;
        // 다른 실행이 먼저 게시하면 처음 읽은 Manifest 버전으로 교체할 수 없다.
        read(Manifest.PATH);
    }

    ObjectStore.File read(String path) {
        var file = objects.get(path);
        if (file != null) existing.put(path, file);
        return file;
    }

    Map<String, ObjectStore.File> list(String prefix) {
        var files = objects.list(prefix);
        existing.putAll(files);
        return files;
    }

    void stage(String path, Manifest.Document document) {
        pending.put(path, document);
    }

    void publish() {
        Manifest.publish(objects, existing, pending);
    }
}
