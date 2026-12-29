package dev.steady.prices.application.sync;

import dev.steady.prices.domain.price.DailyPrice;
import java.io.IOException;
import java.nio.file.Path;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

@DisplayName("운영자의 일봉 이력 갱신")
class PriceSyncAcceptanceTest {
    @TempDir Path directory;

    @Test
    void 과거_이력을_보존하고_수집한_거래일을_날짜순으로_저장한다() throws Exception {
        var operator = new SyncOperator(directory, (start, end, accept) -> {
            accept.accept(new DailyPrice(end, 10, 12, 9, 11, 500));
            accept.accept(new DailyPrice(end.minusDays(1), 10, 12, 9, 11, 500));
        });
        operator.hasPrices("2020-01-02,10,12,9,11,500");


        operator.canRefresh(LocalDate.of(2025, 1, 3),
                "2020-01-02,10,12,9,11,500", "2025-01-02,10,12,9,11,500", "2025-01-03,10,12,9,11,500");
    }

    @Test
    void 수집_도중_실패하면_기존_파일을_보존한다() throws Exception {
        var operator = new SyncOperator(directory, (start, end, accept) -> {
            accept.accept(new DailyPrice(start, 10, 12, 9, 11, 500));
            throw new IOException("공급처 응답 중단");
        });
        operator.hasPrices("2020-01-02,10,12,9,11,500");


        operator.cannotRefresh(LocalDate.of(2025, 1, 3), IOException.class, "공급처 응답 중단");
    }

    @Test
    void 기존_거래일이_누락되면_파일을_교체하지_않는다() throws Exception {
        var operator = new SyncOperator(directory, (start, end, accept) ->
                accept.accept(new DailyPrice(end, 10, 12, 9, 11, 500)));
        operator.hasPrices("2025-01-02,10,12,9,11,500");


        operator.cannotRefresh(LocalDate.of(2025, 1, 3), IllegalStateException.class, "2025-01-02");
    }
}
