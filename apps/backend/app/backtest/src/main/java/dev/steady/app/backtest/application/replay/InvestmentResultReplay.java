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
    private final BigDecimal initialCash;
    private final int batchSize;
    private int dayIndex;
    private int fillIndex;
    private BigDecimal peak;
    private double drawdown;

    public InvestmentResultReplay(InvestmentResult result, long initialCash) {
        this.result = result;
        this.initialCash = BigDecimal.valueOf(initialCash);
        this.peak = this.initialCash;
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
        var equity = lastDay.equity();
        double gain = equity.subtract(initialCash).doubleValue() / initialCash.doubleValue();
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
            peak = peak.max(day.equity());
            drawdown = Math.max(drawdown, peak.subtract(day.equity()).doubleValue() / peak.doubleValue());
        }
    }

    public record Step(int start, boolean complete, List<EquityPoint> series, List<Fill> fills,
                BigDecimal finalEquity, double cumulativeReturn, double maxDrawdown) {}
}
