-- Remember whether the customer chose an exchange or a refund (drives the dashboard).
ALTER TABLE tickets ADD COLUMN resolution text NOT NULL DEFAULT '';

-- The sample ticket used to point at another customer's order, which would now block that customer's item.
UPDATE tickets SET order_id = 'ORD-12345-2'
WHERE id = 'TCK-8821' AND order_id = 'ORD-12345' AND customer_email = 'tier2@example.com'
  AND EXISTS (SELECT 1 FROM orders WHERE id = 'ORD-12345-2' AND customer_email = 'tier2@example.com');

-- One live return per item. Any older duplicates are marked rejected first so the index can be created.
UPDATE tickets SET status = 'rejected'
WHERE id IN (
    SELECT id FROM (
        SELECT id, row_number() OVER (PARTITION BY order_id, product_id ORDER BY created_at DESC, id DESC) AS rn
        FROM tickets WHERE status <> 'rejected'
    ) d WHERE rn > 1
);
CREATE UNIQUE INDEX tickets_one_open_return ON tickets (order_id, product_id) WHERE status <> 'rejected';
