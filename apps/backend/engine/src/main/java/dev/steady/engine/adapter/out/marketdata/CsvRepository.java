package dev.steady.engine.adapter.out.marketdata;

import java.io.IOException;
import java.util.List;

interface CsvRepository {
    CsvFile read(String filename) throws IOException;

    record CsvFile(String header, List<String> rows) {}
}
