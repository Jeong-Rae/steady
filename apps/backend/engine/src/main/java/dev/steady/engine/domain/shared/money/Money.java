package dev.steady.engine.domain.shared.money;

public sealed interface Money permits Won, Dollar {
    Currency currency();

    double returnSince(Money baseline);
}
