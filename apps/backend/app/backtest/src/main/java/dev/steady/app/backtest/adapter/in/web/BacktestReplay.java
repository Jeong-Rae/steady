package dev.steady.app.backtest.adapter.in.web;

import dev.steady.app.backtest.domain.BacktestResult;
import dev.steady.app.backtest.domain.EquityPoint;
import dev.steady.app.backtest.domain.Fill;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

final class BacktestReplay implements Iterator<BacktestReplay.Step> {
    private static final int MAX_STEPS = 20;

    private final BacktestResult result;
    private final long initialCash;
    private final int batchSize;
    private int dayIndex;
    private int fillIndex;
    private long peak;
    private double drawdown;

    BacktestReplay(BacktestResult result, long initialCash) {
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
        for (var day : days) {
            peak = Math.max(peak, day.equity());
            drawdown = Math.max(drawdown, (double) (peak - day.equity()) / peak);
        }

        var date = days.getLast().candle().date();
        var fills = result.fills();
        int firstFill = fillIndex;
        while (fillIndex < fills.size() && !fills.get(fillIndex).date().isAfter(date)) {
            fillIndex++;
        }

        boolean complete = !hasNext();
        long equity = days.getLast().equity();
        double gain = (double) (equity - initialCash) / initialCash;
        return new Step(start, complete, days, fills.subList(firstFill, fillIndex),
                complete ? result.finalEquity() : equity,
                complete ? result.cumulativeReturn() : gain,
                complete ? result.maxDrawdown() : drawdown);
    }

    record Step(int start, boolean complete, List<EquityPoint> series, List<Fill> fills,
                long finalEquity, double cumulativeReturn, double maxDrawdown) {}
}
