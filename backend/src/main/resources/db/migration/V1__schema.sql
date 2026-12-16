CREATE TABLE users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    brand VARCHAR(60) NOT NULL,
    category VARCHAR(60) NOT NULL,
    size VARCHAR(10) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock_available INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE orders (
    order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(30) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    order_date DATETIME NOT NULL,
    delivered_date DATE NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users (user_id)
) ENGINE=InnoDB;

CREATE INDEX idx_orders_order_date ON orders (order_date);
CREATE INDEX idx_orders_customer ON orders (customer_id);

CREATE TABLE order_items (
    order_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders (order_id),
    CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products (product_id)
) ENGINE=InnoDB;

CREATE TABLE return_requests (
    return_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    return_number VARCHAR(30) NOT NULL UNIQUE,
    order_id BIGINT NOT NULL,
    order_item_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    return_reason VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL,
    handling_mode VARCHAR(20) NOT NULL,
    request_date DATETIME NOT NULL,
    label_code VARCHAR(30) NULL,
    tracking_number VARCHAR(30) NULL,
    dropped_off_at DATETIME NULL,
    received_at DATETIME NULL,
    in_support_queue TINYINT(1) NOT NULL DEFAULT 0,
    note VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_returns_order FOREIGN KEY (order_id) REFERENCES orders (order_id),
    CONSTRAINT fk_returns_item FOREIGN KEY (order_item_id) REFERENCES order_items (order_item_id),
    CONSTRAINT fk_returns_product FOREIGN KEY (product_id) REFERENCES products (product_id),
    CONSTRAINT fk_returns_customer FOREIGN KEY (customer_id) REFERENCES users (user_id)
) ENGINE=InnoDB;

CREATE INDEX idx_returns_status ON return_requests (status);
CREATE INDEX idx_returns_request_date ON return_requests (request_date);
CREATE INDEX idx_returns_customer ON return_requests (customer_id);

CREATE TABLE inspection_grades (
    grade_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    return_id BIGINT NOT NULL,
    grade VARCHAR(20) NOT NULL,
    note VARCHAR(500) NULL,
    graded_by BIGINT NOT NULL,
    graded_at DATETIME NOT NULL,
    restocked_at DATETIME NULL,
    CONSTRAINT fk_grades_return FOREIGN KEY (return_id) REFERENCES return_requests (return_id),
    CONSTRAINT fk_grades_user FOREIGN KEY (graded_by) REFERENCES users (user_id)
) ENGINE=InnoDB;

CREATE INDEX idx_grades_graded_at ON inspection_grades (graded_at);

CREATE TABLE refunds (
    refund_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    return_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    type VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL,
    refund_date DATETIME NOT NULL,
    CONSTRAINT fk_refunds_return FOREIGN KEY (return_id) REFERENCES return_requests (return_id)
) ENGINE=InnoDB;

CREATE TABLE return_status_history (
    history_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    return_id BIGINT NOT NULL,
    from_status VARCHAR(30) NULL,
    to_status VARCHAR(30) NOT NULL,
    changed_by BIGINT NULL,
    changed_at DATETIME NOT NULL,
    CONSTRAINT fk_history_return FOREIGN KEY (return_id) REFERENCES return_requests (return_id),
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users (user_id)
) ENGINE=InnoDB;

CREATE INDEX idx_history_return ON return_status_history (return_id);

CREATE TABLE app_settings (
    setting_key VARCHAR(60) PRIMARY KEY,
    setting_value VARCHAR(200) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE audit_log (
    log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    action VARCHAR(60) NOT NULL,
    details VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (user_id)
) ENGINE=InnoDB;
