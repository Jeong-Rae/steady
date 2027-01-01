package dev.steady.prices.domain;

import java.util.Set;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

class ListingTest {
    @Test
    void 거래소와_코드가_같으면_이름이_바뀌어도_같은_종목이다() {
        var original = new Listing("NAS", "AAPL", "Apple", "USD");
        var renamed = new Listing("NAS", "AAPL", "Apple Inc.", "USD");


        var listings = new java.util.HashSet<>(Set.of(original));
        listings.add(renamed);


        assertEquals(1, listings.size());
    }

    @Test
    void 코드가_같아도_거래소가_다르면_다른_종목이다() {
        var nas = new Listing("NAS", "ABC", "ABC", "USD");
        var ams = new Listing("AMS", "ABC", "ABC", "USD");


        assertNotEquals(nas, ams);
    }
}
