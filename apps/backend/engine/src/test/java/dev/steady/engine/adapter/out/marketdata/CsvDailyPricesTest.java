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
}
