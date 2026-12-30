package dev.steady.engine.application.port.out;

import dev.steady.engine.domain.shared.Instrument;
import java.util.List;
import java.util.Optional;

public interface InstrumentRepository {
    List<Instrument> findAll();

    Optional<Instrument> findBySymbol(String symbol);
}
