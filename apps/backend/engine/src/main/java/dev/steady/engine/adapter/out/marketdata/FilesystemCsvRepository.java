package dev.steady.engine.adapter.out.marketdata;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class FilesystemCsvRepository implements CsvRepository {
    private final Path directory;

    FilesystemCsvRepository(@Value("${prices.adjusted-directory}") Path directory) {
        this.directory = directory;
    }

    @Override
    public CsvFile read(String filename) throws IOException {
        try (var reader = Files.newBufferedReader(directory.resolve(filename))) {
            return new CsvFile(reader.readLine(), reader.lines().toList());
        }
    }
}
