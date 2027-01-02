package dev.steady.engine.adapter.out.marketdata;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class PriceHistoryRepositoryAdapterTest {
    private final InstrumentRepositoryAdapter instruments = new InstrumentRepositoryAdapter();

    @Test
    void 파일을_삭제해도_기동할_때_읽은_이력과_분할_배율을_사용한다(@TempDir Path directory) throws IOException {
        for (var instrument : instruments.findAll()) {
            Files.writeString(directory.resolve(instrument.symbol() + ".csv"), """
                    date,open,high,low,close,volume,sharesPerOldShare
                    2018-04-27,53380,53640,52440,53000,30310800,50
                    """);
        }
        var prices = new PriceHistoryRepositoryAdapter(new FilesystemCsvRepository(directory), instruments);
        Files.delete(directory.resolve("005930.csv"));


        var day = prices.load(instruments.findBySymbol("005930").orElseThrow()).firstTradingDay();


        assertThat(day.volume()).isEqualTo(30_310_800);
        assertThat(day.tradedShares()).isEqualTo(606_216);
    }

    @Test
    void 종목_파일이_없으면_초기화에_실패한다(@TempDir Path directory) {
        assertThatIllegalStateException().isThrownBy(() -> new PriceHistoryRepositoryAdapter(new FilesystemCsvRepository(directory), instruments))
                .withMessageContaining("005930.csv");
    }
}
