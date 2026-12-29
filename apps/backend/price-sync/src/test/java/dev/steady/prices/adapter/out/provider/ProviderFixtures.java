package dev.steady.prices.adapter.out.provider;

final class ProviderFixtures {
    static String kisResponse(String date) {
        return """
                {"rt_cd":"0","output1":{"stck_shrn_iscd":"005930"},"output2":[
                {"stck_bsop_date":"%s","stck_oprc":"10","stck_hgpr":"12","stck_lwpr":"9",
                "stck_clpr":"11","acml_vol":"500"}]}
                """.formatted(date);
    }

    static String openDataResponse(String date) {
        return """
                {"response":{"header":{"resultCode":"00"},"body":{"totalCount":2,"items":{"item":[
                {"srtnCd":"005930","basDt":"%s","mkp":"10","hipr":"12","lopr":"9","clpr":"11","trqu":"500"}
                ]}}}}
                """.formatted(date);
    }
}
