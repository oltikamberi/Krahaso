package com.krahaso.product;

import java.util.List;
import java.util.Map;

public interface ProductRepositoryCustom {

    /** One query word: title LIKE patterns, or any product in one of the categories. */
    record SearchGroup(List<String> patterns, List<String> categorySlugs) {
    }

    /**
     * In-stock products whose folded title matches every group. Pass
     * {@code matchAll=false} to keep a product that matches any group, used
     * when the strict search finds too little.
     */
    List<Long> searchCandidateIds(List<SearchGroup> groups, boolean matchAll);

    /** Every folded title word with how many in-stock products use it. */
    Map<String, Integer> titleVocabulary();
}
