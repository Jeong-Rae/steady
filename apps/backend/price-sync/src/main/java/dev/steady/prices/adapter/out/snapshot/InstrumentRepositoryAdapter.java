package dev.steady.prices.adapter.out.snapshot;

import dev.steady.prices.application.port.out.InstrumentRepository;
import dev.steady.prices.domain.Listing;
import java.util.List;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

public final class InstrumentRepositoryAdapter implements InstrumentRepository {
    private static final String PATH = "prices/instruments.json";
    private static final JsonMapper JSON = JsonMapper.builder().build();
    private final List<Listing> registered;

    public InstrumentRepositoryAdapter(List<Listing> registered) {
        boolean hasListings = !registered.isEmpty();
        boolean hasUniqueSymbols = registered.stream().map(Listing::symbol).distinct().count() == registered.size();
        boolean canPublishCatalog = hasListings && hasUniqueSymbols;
        if (!canPublishCatalog) {
            throw new IllegalArgumentException("등록 종목을 확인하세요.");
        }
        this.registered = List.copyOf(registered);
    }

    public static InstrumentRepositoryAdapter bundled() {
        List<InstrumentData> data = JSON.readValue(InstrumentRepositoryAdapter.class.getResourceAsStream("/instruments.json"),
                new TypeReference<>() {});
        return new InstrumentRepositoryAdapter(data.stream().map(InstrumentData::listing).toList());
    }

    @Override
    public List<Listing> registered() {
        return registered;
    }

    void save(PublicationFiles files) {
        files.read(PATH);
        var data = registered.stream().map(InstrumentData::from).toList();
        files.stage(PATH, new Manifest.Document(JSON.writeValueAsString(data), null, null, data.size()));
    }

    private record InstrumentData(String exchange, String symbol, String name, String currency) {
        static InstrumentData from(Listing listing) {
            return new InstrumentData(listing.exchange(), listing.symbol(), listing.name(), listing.currency());
        }

        Listing listing() {
            return Listing.listed(exchange, symbol, name, currency);
        }
    }
}
