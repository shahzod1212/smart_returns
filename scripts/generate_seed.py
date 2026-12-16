import random
import sys
from collections import Counter
from pathlib import Path

PASSWORD_HASH = "$2b$10$hrn4z115pNKffXlHK6Qp8eKoHP7/gjwIQVD8f25BZZ4KXaZQNtDXO"
BRANDS = ["Brand A", "Brand B", "Brand C", "Brand D"]
CATEGORIES = {"Denim": ["S", "M", "L"], "Dresses": ["S", "M", "L"], "Sneakers": ["40", "41", "42"]}
PRODUCT_NAMES = {"Denim": "Slim Denim Jeans", "Dresses": "Summer Midi Dress", "Sneakers": "Urban Sneakers"}
BASE_PRICE = {"Denim": 18000, "Dresses": 22000, "Sneakers": 35000}
BRAND_ADJ = {"Brand A": 0, "Brand B": 2000, "Brand C": 4000, "Brand D": 6000}
SIZE_FIT = ("TOO_SMALL", "TOO_LARGE", "FIT")
TOTAL_ORDERS = 650
SEEDED_RETURNS = 215
ROOT = Path(__file__).resolve().parent.parent
MIGRATIONS = ROOT / "backend" / "src" / "main" / "resources" / "db" / "migration"


def esc(value):
    if value is None:
        return "NULL"
    return "'" + str(value).replace("'", "''") + "'"


def minutes_ago(m):
    return f"DATE_SUB(@now, INTERVAL {int(m)} MINUTE)"


def days_ago_date(d):
    return f"DATE(DATE_SUB(@now, INTERVAL {int(d)} DAY))"


def chunks(rows, size=100):
    for i in range(0, len(rows), size):
        yield rows[i:i + size]


def insert_block(table, columns, rows):
    out = []
    for part in chunks(rows):
        out.append(f"INSERT INTO {table} ({', '.join(columns)}) VALUES\n" + ",\n".join(part) + ";\n")
    return "\n".join(out)


def build_products():
    products = []
    pid = 1
    for brand in BRANDS:
        for category, sizes in CATEGORIES.items():
            for size in sizes:
                sku = f"{brand[-1]}-{category[:3].upper()}-{size}"
                price = BASE_PRICE[category] + BRAND_ADJ[brand]
                products.append({
                    "id": pid, "sku": sku, "name": f"{brand} {PRODUCT_NAMES[category]}",
                    "brand": brand, "category": category, "size": size,
                    "price": price, "stock": 40 + (pid % 7) * 5,
                })
                pid += 1
    return products


def build_reference(products):
    users = [
        (1, "Test Customer 1", "customer1@demo.test", "CUSTOMER"),
        (2, "Test Customer 2", "customer2@demo.test", "CUSTOMER"),
        (3, "Test Warehouse", "warehouse@demo.test", "WAREHOUSE"),
        (4, "Test Support", "support@demo.test", "SUPPORT"),
        (5, "Test Merchandising", "merch@demo.test", "MERCHANDISING"),
    ]
    for n in range(6, 16):
        users.append((n, f"Test Shopper {n - 5}", f"shopper{n - 5}@demo.test", "CUSTOMER"))
    user_rows = [f"({u[0]}, {esc(u[1])}, {esc(u[2])}, {esc(PASSWORD_HASH)}, {esc(u[3])}, NOW())" for u in users]
    product_rows = [
        f"({p['id']}, {esc(p['sku'])}, {esc(p['name'])}, {esc(p['brand'])}, {esc(p['category'])}, {esc(p['size'])}, {p['price']}.00, {p['stock']})"
        for p in products
    ]
    sql = insert_block("users", ["user_id", "full_name", "email", "password_hash", "role", "created_at"], user_rows)
    sql += "\n" + insert_block("products", ["product_id", "sku", "name", "brand", "category", "size", "price", "stock_available"], product_rows)
    sql += "\nINSERT INTO app_settings (setting_key, setting_value) VALUES ('return_window_days', '14');\n"
    return sql


def plan_returns(rng, products):
    by_key = {(p["brand"], p["category"], p["size"]): p for p in products}
    hero = by_key[("Brand A", "Denim", "M")]
    others = [p for p in products if p["id"] != hero["id"]]
    specs = []
    for reason, count in (("TOO_SMALL", 34), ("FIT", 5), ("TOO_LARGE", 3)):
        specs += [(hero, reason)] * count
    pool = ["TOO_SMALL"] * 45 + ["TOO_LARGE"] * 35 + ["FIT"] * 28 + ["DEFECT"] * 40 + ["NOT_AS_DESCRIBED"] * 25
    rng.shuffle(pool)
    for reason in pool:
        specs.append((rng.choice(others), reason))
    rng.shuffle(specs)
    return specs, hero


def build_transactions(seed):
    rng = random.Random(seed)
    products = build_products()
    by_key = {(p["brand"], p["category"], p["size"]): p for p in products}
    specs, hero = plan_returns(rng, products)
    assert len(specs) == SEEDED_RETURNS

    orders, items, returns, grades, refunds, history = [], [], [], [], [], []
    stats = []

    def add_order(oid, number, customer, order_minutes, delivered_days, product, qty=1):
        delivered = "NULL" if delivered_days is None else days_ago_date(delivered_days)
        total = product["price"] * qty
        orders.append(f"({oid}, {esc(number)}, {customer}, {minutes_ago(order_minutes)}, {delivered}, {total}.00)")
        items.append(f"({oid}, {oid}, {product['id']}, {qty}, {product['price']}.00)")

    demo_hero = hero
    demo_sneaker = by_key[("Brand C", "Sneakers", "42")]
    demo_dress = by_key[("Brand B", "Dresses", "M")]
    add_order(1, "ORD-DEMO-001", 1, 5 * 1440 + 90, 3, demo_hero)
    add_order(2, "ORD-DEMO-002", 1, 47 * 1440 + 90, 45, demo_sneaker)
    add_order(3, "ORD-DEMO-003", 2, 8 * 1440 + 90, 6, demo_dress)
    add_order(4, "ORD-DEMO-004", 1, 4 * 1440 + 90, 2, demo_dress)

    awaiting_slots = set()
    candidates = []

    plans = []
    for idx, (product, reason) in enumerate(specs):
        a = rng.randint(3, 40)
        d = rng.randint(0, min(2, a - 3))
        k = a - 2 - d
        plans.append({"product": product, "reason": reason, "a": a, "k": k, "customer": rng.randint(1, 15), "demo": False})
        if 3 <= k <= 5:
            candidates.append(idx)
    for idx in rng.sample(candidates, 3):
        awaiting_slots.add(idx)
    plans.append({"product": demo_dress, "reason": "FIT", "a": 8, "k": 6, "customer": 2, "demo": True, "order_id": 3})

    order_id = 5
    return_id = 1
    for idx, plan in enumerate(plans):
        product = plan["product"]
        if plan["demo"]:
            oid = plan["order_id"]
        else:
            oid = order_id
            order_id += 1
            add_order(oid, f"ORD-{oid:05d}", plan["customer"], plan["a"] * 1440 + rng.randint(0, 600),
                      plan["a"] - 2, product)
        req_min = plan["k"] * 1440 + rng.randint(0, 11) * 60 + rng.randint(0, 59)
        mode = "SELF_SERVICE" if rng.random() < 0.75 else "SUPPORT_ASSISTED"
        label = "LBL-" + "".join(rng.choice("0123456789ABCDEF") for _ in range(8))
        tracking = "KZ" + "".join(rng.choice("0123456789") for _ in range(10))
        customer = plan["customer"]
        status = "LABEL_ISSUED"
        dropped = received = None
        support_queue = 0
        grade = None
        graded_min = None
        k = plan["k"]
        events = [(None, "REQUESTED", customer, req_min), ("REQUESTED", "LABEL_ISSUED", customer, req_min - 1)]
        if k == 1:
            if rng.random() < 0.5:
                status = "IN_TRANSIT"
                dropped = req_min - rng.randint(120, 300)
                events.append(("LABEL_ISSUED", "IN_TRANSIT", customer, dropped))
        elif k <= 5 and idx not in awaiting_slots:
            status = "IN_TRANSIT"
            dropped = req_min - rng.randint(180, 600)
            events.append(("LABEL_ISSUED", "IN_TRANSIT", customer, dropped))
        elif k <= 5:
            status = "AWAITING_INSPECTION"
            dropped = req_min - rng.randint(180, 600)
            received = dropped - rng.randint(1200, 2400)
            events.append(("LABEL_ISSUED", "IN_TRANSIT", customer, dropped))
            events.append(("IN_TRANSIT", "AWAITING_INSPECTION", 3, received))
        else:
            dropped = req_min - rng.randint(240, 1200)
            received = dropped - rng.randint(1440, 4320)
            graded_min = received - rng.randint(120, 1800)
            roll = rng.random()
            grade = "RESELLABLE" if roll < 0.75 else ("REFURBISH" if roll < 0.85 else "DAMAGED")
            events.append(("LABEL_ISSUED", "IN_TRANSIT", customer, dropped))
            events.append(("IN_TRANSIT", "AWAITING_INSPECTION", 3, received))
            if grade == "RESELLABLE":
                status = "REFUNDED"
                events.append(("AWAITING_INSPECTION", "REFUND_PENDING", 3, graded_min))
                events.append(("REFUND_PENDING", "REFUNDED", 3, graded_min))
            else:
                status = "AWAITING_INSPECTION"
                if grade == "DAMAGED":
                    support_queue = 1
        returns.append(
            f"({return_id}, {esc('RET-%06d' % return_id)}, {oid}, {oid}, {product['id']}, {customer}, {esc(plan['reason'])}, "
            f"{esc(status)}, {esc(mode)}, {minutes_ago(req_min)}, {esc(label)}, {esc(tracking)}, "
            f"{minutes_ago(dropped) if dropped is not None else 'NULL'}, {minutes_ago(received) if received is not None else 'NULL'}, "
            f"{support_queue}, NULL, {minutes_ago(req_min)}, {minutes_ago(min(m for _, _, _, m in events))})"
        )
        for frm, to, by, m in events:
            history.append(f"({return_id}, {esc(frm)}, {esc(to)}, {by}, {minutes_ago(m)})")
        if grade:
            restocked = minutes_ago(graded_min) if grade == "RESELLABLE" else "NULL"
            grades.append(f"({return_id}, {esc(grade)}, NULL, 3, {minutes_ago(graded_min)}, {restocked})")
            if grade == "RESELLABLE":
                refunds.append(f"({return_id}, {product['price']}.00, 'AFTER_INSPECTION', 'REFUNDED', {minutes_ago(graded_min)})")
        stats.append((req_min, product, plan["reason"]))
        return_id += 1

    filler_total = TOTAL_ORDERS - 4 - (order_id - 5)
    for _ in range(filler_total):
        oid = order_id
        order_id += 1
        a = rng.randint(0, 40)
        product = rng.choice(products)
        qty = 1 if rng.random() < 0.85 else 2
        add_order(oid, f"ORD-{oid:05d}", rng.randint(6, 15), a * 1440 + rng.randint(0, 600),
                  (a - 2) if a >= 2 else None, product, qty)

    sql = "SET @now = NOW();\n\n"
    sql += insert_block("orders", ["order_id", "order_number", "customer_id", "order_date", "delivered_date", "total_amount"], orders) + "\n"
    sql += insert_block("order_items", ["order_item_id", "order_id", "product_id", "quantity", "unit_price"], items) + "\n"
    sql += insert_block("return_requests", [
        "return_id", "return_number", "order_id", "order_item_id", "product_id", "customer_id", "return_reason", "status",
        "handling_mode", "request_date", "label_code", "tracking_number", "dropped_off_at", "received_at",
        "in_support_queue", "note", "created_at", "updated_at"], returns) + "\n"
    sql += insert_block("inspection_grades", ["return_id", "grade", "note", "graded_by", "graded_at", "restocked_at"], grades) + "\n"
    sql += insert_block("refunds", ["return_id", "amount", "type", "status", "refund_date"], refunds) + "\n"
    sql += insert_block("return_status_history", ["return_id", "from_status", "to_status", "changed_by", "changed_at"], history)
    return sql, stats, hero


def top_combo(stats, days):
    counter = Counter()
    for req_min, product, reason in stats:
        if req_min <= days * 1440 and reason in SIZE_FIT:
            counter[(product["brand"], product["category"], product["size"])] += 1
    return counter.most_common(3)


def main():
    chosen = None
    for seed in range(407, 500):
        sql, stats, hero = build_transactions(seed)
        hero_key = (hero["brand"], hero["category"], hero["size"])
        t7 = top_combo(stats, 7)
        t30 = top_combo(stats, 30)
        if t7 and t30 and t7[0][0] == hero_key and t30[0][0] == hero_key and (len(t7) < 2 or t7[0][1] > t7[1][1]):
            chosen = (seed, sql, stats)
            break
    if chosen is None:
        print("no suitable seed found", file=sys.stderr)
        sys.exit(1)
    seed, transactions, stats = chosen
    products = build_products()
    reference = build_reference(products)
    (MIGRATIONS / "V2__reference_data.sql").write_text(reference, encoding="utf-8")
    (MIGRATIONS / "V3__demo_data.sql").write_text(transactions, encoding="utf-8")
    reset = (
        "DELETE FROM audit_log;\nDELETE FROM return_status_history;\nDELETE FROM refunds;\n"
        "DELETE FROM inspection_grades;\nDELETE FROM return_requests;\nDELETE FROM order_items;\nDELETE FROM orders;\n"
        "UPDATE products SET stock_available = 40 + (product_id MOD 7) * 5;\n"
        "UPDATE app_settings SET setting_value = '14' WHERE setting_key = 'return_window_days';\n\n"
    ) + transactions
    (ROOT / "scripts" / "reset-demo.sql").write_text(reset, encoding="utf-8")
    print("seed", seed, "returns", len(stats))
    print("top 7d", top_combo(stats, 7))
    print("top 30d", top_combo(stats, 30))


if __name__ == "__main__":
    main()
