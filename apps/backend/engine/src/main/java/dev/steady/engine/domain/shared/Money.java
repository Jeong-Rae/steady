package dev.steady.engine.domain.shared;

public interface Money<T extends Money<T>> {
    T plus(T other);

    T minus(T other);

    T times(long quantity);

    long affordableSharesAt(T price);

    double returnSince(T baseline);

    String currency();
}
