package dev.steady.app.backtest.application.replay;

import dev.steady.app.backtest.domain.result.BacktestResult;
import dev.steady.app.backtest.domain.result.EquityPoint;
import dev.steady.app.backtest.domain.result.Fill;
import java.time.LocalDate;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

public final class BacktestReplay implements Iterator<BacktestReplay.Step> {
    private static final int MAX_STEPS = 20;

    private final BacktestResult result;
    private final long initialCash;
    private final int batchSize;
    private int dayIndex;
    private int fillIndex;
    private long peak;
    private double drawdown;

    public BacktestReplay(BacktestResult result, long initialCash) {
        this.result = result;
        this.initialCash = initialCash;
        this.peak = initialCash;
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

        trackDrawdown(days);
        long equity = lastDay.equity();
        double gain = (double) (equity - initialCash) / initialCash;
        return new Step(start, false, days, fills, equity, gain, drawdown);
    }

    private List<Fill> fillsThrough(LocalDate date) {
        var fills = result.fills();
        int firstFill = fillIndex;
        while (fillIndex < fills.size() && !fills.get(fillIndex).date().isAfter(date)) {
            fillIndex++;
        }
        return fills.subList(firstFill, fillIndex);
    }

    private void trackDrawdown(List<EquityPoint> days) {
        for (var day : days) {
            peak = Math.max(peak, day.equity());
            drawdown = Math.max(drawdown, (double) (peak - day.equity()) / peak);
        }
    }

    public record Step(int start, boolean complete, List<EquityPoint> series, List<Fill> fills,
                long finalEquity, double cumulativeReturn, double maxDrawdown) {}
}
