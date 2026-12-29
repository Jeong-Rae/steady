package dev.steady.engine.domain.shared;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@DisplayName("원화 계산")
class WonTest {
    @ParameterizedTest
    @CsvSource({"9, 0", "10, 1", "11, 1"})
    void 한_주_가격을_기준으로_정수_수량만_살_수_있다(long cash, long expected) {
        var balance = new Won(cash);


        long quantity = balance.affordableSharesAt(new Won(10));


        assertThat(quantity).isEqualTo(expected);
    }

    @Test
    void 잔액보다_큰_금액을_차감할_수_없다() {
        var balance = new Won(10);


        assertThatIllegalArgumentException().isThrownBy(() -> balance.minus(new Won(11)));
    }

    @Test
    void 정수_범위를_넘는_평가액을_거부한다() {
        var price = new Won(Long.MAX_VALUE);


        assertThatExceptionOfType(ArithmeticException.class).isThrownBy(() -> price.times(2));
    }
}
