package dev.steady.engine.adapter.out.marketdata;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class CsvDailyPricesTest {
    @Test
    void 갱신한_시세는_다음_조회부터_반영된다(@TempDir Path directory) throws IOException {
        var header = "date,open,high,low,close,volume\n";
        var file = Files.writeString(directory.resolve("005930.csv"), header + "2025-01-02,10,12,9,11,500\n");
        var prices = new CsvDailyPrices(file.toString());
        var before = prices.load();


        Files.writeString(file, header + "2025-01-02,10,12,9,12,500\n");


        assertThat(before.firstTradingDay().close()).isEqualTo(11);
        assertThat(prices.load().firstTradingDay().close()).isEqualTo(12);
    }

    @Test
    void 환산_거래량과_당시_거래량을_구분한다(@TempDir Path directory) throws IOException {
        var file = Files.writeString(directory.resolve("005930.csv"), """
                date,open,high,low,close,volume,sharesPerOldShare
                2018-04-27,53380,53640,52440,53000,30310800,50
                """);


        var day = new CsvDailyPrices(file.toString()).load().firstTradingDay();


        assertThat(day.volume()).isEqualTo(30_310_800);
        assertThat(day.tradedShares()).isEqualTo(606_216);
    }
}
