package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.MarketStorage;
import dev.steady.prices.domain.Listing;
import java.util.List;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

public record InstrumentRepository(List<Listing> registered) implements MarketStorage.Instruments {
    private static final String PATH = "prices/instruments.json";
    private static final JsonMapper JSON = JsonMapper.builder().build();

    public InstrumentRepository {
        registered = List.copyOf(registered);
        if (registered.isEmpty() || registered.stream().map(Listing::symbol).distinct().count() != registered.size()) {
            throw new IllegalArgumentException("등록 종목을 확인하세요.");
        }
    }

    public static InstrumentRepository bundled() {
        return new InstrumentRepository(JSON.readValue(InstrumentRepository.class.getResourceAsStream("/instruments.json"),
                new TypeReference<>() {}));
    }

    void save(PublicationFiles files) {
        files.read(PATH);
        files.stage(PATH, new Manifest.Document(JSON.writeValueAsString(registered), null, null, registered.size()));
    }
}
