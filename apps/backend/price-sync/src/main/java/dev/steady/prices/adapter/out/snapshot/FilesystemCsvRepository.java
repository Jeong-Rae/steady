package dev.steady.prices.adapter.out.snapshot;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.stream.Stream;

final class FilesystemCsvRepository {
    private final Path file;

    FilesystemCsvRepository(Path file) {
        this.file = file;
    }

    List<String> readRows() throws IOException {
        boolean hasSnapshot = Files.exists(file);
        if (!hasSnapshot) {
            return List.of();
        }
        try (var lines = Files.lines(file)) {
            return lines.skip(1).toList();
        }
    }

    void replace(String header, Stream<String> rows) throws IOException {
        var temp = Files.createTempFile(file.toAbsolutePath().getParent(), "prices-", ".tmp");
        try {
            try (var writer = Files.newBufferedWriter(temp)) {
                writer.write(header + "\n");
                var iterator = rows.iterator();
                while (iterator.hasNext()) {
                    writer.write(iterator.next() + "\n");
                }
            }
            Files.move(temp, file, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temp);
        }
    }
}
