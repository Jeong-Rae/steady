package dev.steady.app.backtest.domain.backtest;

import java.time.LocalDate;

public record AvailableInstrument(String symbol, String name, String currency, LocalDate firstDate, LocalDate lastDate) {}
