package dev.steady.prices.adapter.out.snapshot;

import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.Storage;
import java.util.HashMap;
import java.util.Map;

import static java.nio.charset.StandardCharsets.UTF_8;

public final class GcsObjectStore implements ObjectStore {
    private final Storage storage;
    private final String bucket;

    public GcsObjectStore(Storage storage, String bucket) {
        this.storage = storage;
        this.bucket = bucket;
        boolean isVersioningEnabled = Boolean.TRUE.equals(storage.get(bucket).versioningEnabled());
        if (!isVersioningEnabled) {
            throw new IllegalStateException("게시 전에 버킷 객체 버전 관리를 활성화하세요.");
        }
    }

    @Override
    public File get(String path) {
        var blob = storage.get(bucket, path);
        return blob == null ? null : new File(blob.getGeneration(), new String(blob.getContent(), UTF_8));
    }

    @Override
    public Map<String, File> list(String prefix) {
        var files = new HashMap<String, File>();
        for (var blob : storage.list(bucket, Storage.BlobListOption.prefix(prefix)).iterateAll()) {
            files.put(blob.getName(), new File(blob.getGeneration(), new String(blob.getContent(), UTF_8)));
        }
        return files;
    }

    @Override
    public long put(String path, long expectedGeneration, String content) {
        var type = path.endsWith(".json") ? "application/json" : "text/csv";
        var info = BlobInfo.newBuilder(bucket, path).setContentType(type).build();
        return storage.create(info, content.getBytes(UTF_8),
                Storage.BlobTargetOption.generationMatch(expectedGeneration)).getGeneration();
    }
}
