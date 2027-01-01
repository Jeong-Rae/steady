package dev.steady.app.backtest.application.replay;

import dev.steady.app.backtest.domain.result.InvestmentResult;
import dev.steady.app.backtest.domain.result.EquityPoint;
import dev.steady.app.backtest.domain.result.Fill;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

public final class InvestmentResultReplay implements Iterator<InvestmentResultReplay.Step> {
    private static final int MAX_STEPS = 20;

    private final InvestmentResult result;
    private final int batchSize;
    private int dayIndex;
    private int fillIndex;

    public InvestmentResultReplay(InvestmentResult result) {
        this.result = result;
        this.batchSize = Math.ceilDiv(result.series().size(), MAX_STEPS);
    }

    @Override
    public boolean hasNext() {
        return dayIndex < result.series().size();
    }

    @Override
    public Step next() {
        if (!hasNext()) {
            throw new NoSuchElementException();
        }
        int start = dayIndex;
        dayIndex = Math.min(start + batchSize, result.series().size());
        var days = result.series().subList(start, dayIndex);
        var lastDay = days.getLast();
        var fills = fillsThrough(lastDay.candle().date());

        if (!hasNext()) {
            return new Step(start, true, days, fills,
                    result.finalEquity(), result.cumulativeReturn(), result.maxDrawdown());
        }

        var principal = BigDecimal.valueOf(lastDay.totalContributed());
        var equity = lastDay.equity();
        double gain = principal.signum() == 0 ? 0 : equity.subtract(principal).doubleValue() / principal.doubleValue();
        return new Step(start, false, days, fills, equity, gain, lastDay.maxDrawdown());
    }

    private List<Fill> fillsThrough(LocalDate date) {
        var fills = result.fills();
        int firstFill = fillIndex;
        while (fillIndex < fills.size() && !fills.get(fillIndex).date().isAfter(date)) {
            fillIndex++;
        }
        return fills.subList(firstFill, fillIndex);
    }

    public record Step(int start, boolean complete, List<EquityPoint> series, List<Fill> fills,
                BigDecimal finalEquity, double cumulativeReturn, double maxDrawdown) {}
}
