package dev.steady.prices.adapter.out.snapshot;

import com.google.cloud.storage.BlobInfo;
import com.google.cloud.storage.Storage;
import dev.steady.prices.application.port.out.MarketStore;
import java.util.HashMap;
import java.util.Map;

import static java.nio.charset.StandardCharsets.UTF_8;

public record CloudMarketStore(Storage storage, String bucket) implements MarketStore {
    @Override
    public Map<String, File> load() {
        if (!Boolean.TRUE.equals(storage.get(bucket).versioningEnabled())) {
            throw new IllegalStateException("게시 전에 버킷 객체 버전 관리를 활성화하세요.");
        }
        var files = new HashMap<String, File>();
        // 목록을 읽는 중 다른 실행이 게시하면 처음 읽은 Manifest 버전으로 교체가 거부된다.
        var manifest = storage.get(bucket, "prices/manifest.json");
        if (manifest != null) {
            files.put(manifest.getName(), new File(manifest.getGeneration(), new String(manifest.getContent(), UTF_8)));
        }
        for (var blob : storage.list(bucket, Storage.BlobListOption.prefix("prices/")).iterateAll()) {
            var path = blob.getName();
            if (path.matches("prices/[^/]+/[^/]+/(raw/[0-9]{4}|adjusted|close)\\.csv")) {
                files.put(path, new File(blob.getGeneration(), new String(blob.getContent(), UTF_8)));
            }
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
