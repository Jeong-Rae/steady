package dev.steady.engine.domain.shared.money;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.math.BigDecimal;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@DisplayName("금액 계산")
class MoneyTest {
    @ParameterizedTest
    @CsvSource({"9, 0", "10, 1", "11, 1"})
    void 한_주_가격을_기준으로_정수_수량만_살_수_있다(long cash, long expected) {
        var balance = new Won(cash);


        long quantity = balance.affordableSharesAt(new Won(10));


        assertThat(quantity).isEqualTo(expected);
    }

    @Test
    void 통화가_다른_금액으로_수익률을_구할_수_없다() {
        var equity = new Dollar(100);


        assertThatIllegalArgumentException().isThrownBy(() -> equity.returnSince(new Won(100)));
    }

    @Test
    void 잔액보다_큰_금액을_차감할_수_없다() {
        var balance = new Won(10);


        assertThatIllegalArgumentException().isThrownBy(() -> balance.minus(new Won(11)));
    }

    @Test
    void 원화_잔액이_정수_범위를_넘으면_입금을_거부한다() {
        var balance = new Won(Long.MAX_VALUE);


        assertThatExceptionOfType(ArithmeticException.class).isThrownBy(() -> balance.plus(new Won(1)));
    }

    @Test
    void 정수_범위를_넘는_평가액을_거부한다() {
        var price = new Won(Long.MAX_VALUE);


        assertThatExceptionOfType(ArithmeticException.class).isThrownBy(() -> price.times(2));
    }

    @Test
    void 달러_주문은_센트_미만의_수정주가도_그대로_정산한다() {
        var cash = new Dollar(1);
        var price = new Dollar(new BigDecimal("0.3333"));


        var balance = cash.minus(price.times(cash.affordableSharesAt(price)));


        assertThat(balance.amount()).isEqualByComparingTo("0.0001");
    }
}
