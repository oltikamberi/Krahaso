package com.krahaso.product;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ProductRepositoryImpl implements ProductRepositoryCustom {

    private static final String NORM =
            "(' ' || regexp_replace(translate(lower(p.name || ' ' || coalesce(p.brand, '')), "
                    + "'ëçéèêáàäâíìîïóòôöúùûüýÿñšž', "
                    + "'eceeeaaaaaiiiioooouuuuyynsz'), '[^a-z0-9]+', ' ', 'g') || ' ')";

    private static final String VISIBLE = """
            p.current_price >= 50
              AND p.in_stock = true
              AND p.provider_id NOT IN (SELECT id FROM providers WHERE slug = 'demo')
            """;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<Long> searchCandidateIds(List<SearchGroup> groups, boolean matchAll) {
        if (groups == null || groups.isEmpty()) {
            return List.of();
        }
        StringBuilder sql = new StringBuilder("SELECT p.id FROM products p WHERE ")
                .append(VISIBLE)
                .append(" AND (");
        List<Object> params = new ArrayList<>();
        for (int g = 0; g < groups.size(); g++) {
            if (g > 0) {
                sql.append(matchAll ? " AND " : " OR ");
            }
            SearchGroup group = groups.get(g);
            List<String> alternatives = new ArrayList<>();
            for (String pattern : group.patterns()) {
                params.add(pattern);
                alternatives.add(NORM + " LIKE ?" + params.size());
            }
            if (!group.categorySlugs().isEmpty()) {
                List<String> slots = new ArrayList<>();
                for (String slug : group.categorySlugs()) {
                    params.add(slug);
                    slots.add("?" + params.size());
                }
                alternatives.add("p.category_id IN (SELECT id FROM categories WHERE slug IN ("
                        + String.join(", ", slots) + "))");
            }
            sql.append("(").append(alternatives.isEmpty() ? "false" : String.join(" OR ", alternatives))
                    .append(")");
        }
        sql.append(") LIMIT 3000");

        Query query = entityManager.createNativeQuery(sql.toString());
        for (int i = 0; i < params.size(); i++) {
            query.setParameter(i + 1, params.get(i));
        }
        List<?> rows = query.getResultList();
        List<Long> ids = new ArrayList<>(rows.size());
        for (Object row : rows) {
            ids.add(((Number) row).longValue());
        }
        return ids;
    }

    @Override
    public Map<String, Integer> titleVocabulary() {
        List<?> rows = entityManager.createNativeQuery("""
                SELECT w, count(*) FROM (
                  SELECT unnest(string_to_array(trim(%s), ' ')) AS w
                  FROM products p WHERE %s
                ) words
                WHERE length(w) >= 3
                GROUP BY w
                """.formatted(NORM, VISIBLE)).getResultList();
        Map<String, Integer> vocabulary = new HashMap<>(rows.size() * 2);
        for (Object row : rows) {
            Object[] cells = (Object[]) row;
            vocabulary.put((String) cells[0], ((Number) cells[1]).intValue());
        }
        return vocabulary;
    }
}
