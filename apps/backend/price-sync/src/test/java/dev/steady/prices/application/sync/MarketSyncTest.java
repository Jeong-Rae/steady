package dev.steady.prices.application.sync;

import dev.steady.prices.adapter.out.snapshot.InstrumentRepositoryAdapter;
import dev.steady.prices.adapter.out.snapshot.ObjectStore;
import dev.steady.prices.adapter.out.snapshot.StoragePublication;
import dev.steady.prices.domain.price.DailyPrice;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;

class MarketSyncTest {
    private static final String RAW = "prices/NAS/AAPL/raw/2020.csv";
    private static final String ADJUSTED = "prices/NAS/AAPL/adjusted.csv";
    private static final String FX = "prices/FX/USDKRW/close.csv";
    private static final String MANIFEST = "prices/manifest.json";
    private static final ZonedDateTime NOW = ZonedDateTime.parse("2020-09-01T09:10:00+09:00");
    private final Bucket bucket = new Bucket();

    @Test
    void 한투가_반환한_거래일만_반영하고_분할과_환율을_같은_Manifest에_게시한다() throws Exception {
        var sync = syncWithClose(101);


        sync.run(NOW);


        assertFalse(bucket.text(RAW).contains("2020-08-27"));
        assertTrue(bucket.text(ADJUSTED).contains("2020-08-28,100,100,100,100,40,4"));
        assertTrue(bucket.text(ADJUSTED).endsWith("2020-08-31,101,101,101,101,10,1\n"));
        assertTrue(bucket.text(FX).endsWith("2020-08-31,1200\n"));
        var manifest = JsonMapper.builder().build().readTree(bucket.text(MANIFEST)).required("files");
        assertEquals(1, manifest.required("prices/instruments.json").required("rowCount").asInt());
        assertEquals("AAPL", JsonMapper.builder().build().readTree(bucket.text("prices/instruments.json"))
                .get(0).required("symbol").asString());
        assertEquals(2, manifest.required(ADJUSTED).required("rowCount").asInt());
        for (var path : manifest.propertyNames()) {
            assertEquals(Long.toString(bucket.files.get(path).generation()), manifest.required(path).required("generation").asString());
        }
    }

    @Test
    void 같은_응답으로_다시_실행하면_파일과_Manifest를_교체하지_않는다() throws Exception {
        var sync = syncWithClose(101);
        sync.run(NOW);
        var before = bucket.load();


        sync.run(NOW);


        assertEquals(before, bucket.load());
    }

    @Test
    void 일부_파일_저장이_실패하면_이전_Manifest를_유지한다() throws Exception {
        syncWithClose(101).run(NOW);
        var previous = bucket.text(MANIFEST);
        bucket.fail = RAW;


        assertThrows(IllegalStateException.class, () -> syncWithClose(102).run(NOW));


        assertEquals(previous, bucket.text(MANIFEST));
    }

    @Test
    void 환율_수집이_실패하면_종목_정보와_시세도_게시하지_않는다() {
        var storage = appleStorage();
        var before = bucket.load();
        var sync = new MarketSync(storage, listing -> (start, end, accept) ->
                accept.accept(new DailyPrice(end, 101, 101, 101, 101, 10)),
                (start, end) -> { throw new java.io.IOException("ECOS 장애"); });


        assertThrows(java.io.IOException.class, () -> sync.run(NOW));


        assertEquals(before, bucket.load());
    }

    @Test
    void 기존_Manifest의_환율_파일이_없으면_새_시세를_게시하지_않는다() throws Exception {
        syncWithClose(101).run(NOW);
        bucket.files.remove(FX);
        var before = bucket.load();


        assertThrows(IllegalStateException.class, () -> syncWithClose(102).run(NOW));


        assertEquals(before, bucket.load());
    }

    private StoragePublication appleStorage() {
        var listings = InstrumentRepositoryAdapter.bundled().registered().stream()
                .filter(item -> item.symbol().equals("AAPL")).toList();
        return new StoragePublication(bucket, new InstrumentRepositoryAdapter(listings));
    }

    private MarketSync syncWithClose(int close) {
        return new MarketSync(appleStorage(), listing -> (start, end, accept) -> {
            assertEquals(LocalDate.parse("2020-08-31"), end);
            accept.accept(new DailyPrice(end.minusDays(3), 400, 400, 400, 400, 10));
            accept.accept(new DailyPrice(end, close, close, close, close, 10));
        }, (start, end) -> Map.of(end, BigDecimal.valueOf(1200)));
    }

    private static class Bucket implements ObjectStore {
        private final Map<String, File> files = new HashMap<>();
        private String fail;

        Bucket() {
            put(RAW, 0, "date,open,high,low,close,volume\n2020-08-27,400,400,400,400,10\n");
        }

        String text(String path) {
            return files.get(path).content();
        }

        public File get(String path) {
            return files.get(path);
        }

        public Map<String, File> list(String prefix) {
            var result = new HashMap<String, File>();
            files.forEach((path, file) -> {
                boolean isUnderPrefix = path.startsWith(prefix);
                if (isUnderPrefix) result.put(path, file);
            });
            return result;
        }

        public Map<String, File> load() {
            return Map.copyOf(files);
        }

        public long put(String path, long expected, String content) {
            boolean shouldFail = path.equals(fail);
            if (shouldFail) throw new IllegalStateException("저장 실패");
            assertEquals(expected, files.getOrDefault(path, new File(0, "")).generation());
            files.put(path, new File(expected + 1, content));
            return expected + 1;
        }
    }
}
