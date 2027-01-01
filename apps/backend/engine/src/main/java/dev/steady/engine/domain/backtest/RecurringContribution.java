package dev.steady.engine.domain.backtest;

import dev.steady.engine.domain.shared.InvalidInvestmentConditionsException;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;

public record RecurringContribution(long amount, Frequency frequency) {
    public enum Frequency { DAILY, WEEKLY, MONTHLY }

    public RecurringContribution {
        if (amount < 1 || amount > 100_000_000 || frequency == null) {
            throw new InvalidInvestmentConditionsException(InvalidInvestmentConditionsException.Reason.INVALID_CONTRIBUTION);
        }
    }

    /** 직전 거래일 다음 날부터 오늘까지 도래한 납입금을 합산합니다. */
    public long amountDue(LocalDate from, LocalDate tradingDay) {
        long count = switch (frequency) {
            case DAILY -> 1;
            case WEEKLY -> {
                var monday = from.with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY));
                yield monday.isAfter(tradingDay) ? 0 : ChronoUnit.WEEKS.between(monday, tradingDay) + 1;
            }
            case MONTHLY -> {
                var months = ChronoUnit.MONTHS.between(YearMonth.from(from), YearMonth.from(tradingDay));
                yield from.getDayOfMonth() == 1 ? months + 1 : months;
            }
        };
        return Math.multiplyExact(amount, count);
    }
}
