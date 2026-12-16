SELECT
    p.brand,
    p.category,
    p.size,
    COUNT(r.return_id) AS size_fit_returns
FROM return_requests r
JOIN products p
    ON r.product_id = p.product_id
WHERE r.return_reason IN ('too_small', 'too_large', 'fit')
GROUP BY p.brand, p.category, p.size
ORDER BY size_fit_returns DESC;

SELECT
    handling_mode,
    COUNT(return_id) AS return_count
FROM return_requests
WHERE request_date >= '2026-11-01'
GROUP BY handling_mode;

SELECT return_number, status, return_reason, request_date
FROM return_requests
ORDER BY return_id DESC
LIMIT 5;

SELECT g.grade, g.graded_at, r.return_number
FROM inspection_grades g
JOIN return_requests r ON r.return_id = g.return_id
ORDER BY g.grade_id DESC
LIMIT 5;
