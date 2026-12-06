-- V4__add_slots_customers_and_audit_details.sql
-- Adds customers, booking_slots, booking_status_history, operational audit columns, charges, and notification deduplication.

CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NULL,
    phone VARCHAR(20) NULL,
    email VARCHAR(120) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE booking_slots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service_center_id BIGINT NOT NULL,
    slot_date DATE NOT NULL,
    start_time VARCHAR(10) NOT NULL,
    end_time VARCHAR(10) NOT NULL,
    max_capacity INT NOT NULL DEFAULT 3,
    booked_count INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    version BIGINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_slot_center_date_time UNIQUE (service_center_id, slot_date, start_time, end_time),
    CONSTRAINT fk_slot_center FOREIGN KEY (service_center_id) REFERENCES service_centers (id)
);

CREATE TABLE booking_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    previous_status VARCHAR(30) NULL,
    new_status VARCHAR(30) NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    changed_at DATETIME NOT NULL,
    remarks VARCHAR(500) NULL,
    CONSTRAINT fk_bsh_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id) ON DELETE CASCADE
);

ALTER TABLE service_bookings ADD COLUMN customer_id BIGINT NULL;
ALTER TABLE service_bookings ADD COLUMN booking_slot_id BIGINT NULL;
ALTER TABLE service_bookings ADD COLUMN confirmed_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN confirmed_at DATETIME NULL;
ALTER TABLE service_bookings ADD COLUMN received_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN started_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN completed_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN ready_for_delivery_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN ready_for_delivery_at DATETIME NULL;
ALTER TABLE service_bookings ADD COLUMN delivered_by VARCHAR(100) NULL;
ALTER TABLE service_bookings ADD COLUMN vehicle_condition_notes VARCHAR(500) NULL;
ALTER TABLE service_bookings ADD COLUMN spare_parts_used TEXT NULL;
ALTER TABLE service_bookings ADD COLUMN labour_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE service_bookings ADD COLUMN parts_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE service_bookings ADD COLUMN additional_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;

ALTER TABLE service_bookings ADD CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES customers (id);
ALTER TABLE service_bookings ADD CONSTRAINT fk_bookings_slot FOREIGN KEY (booking_slot_id) REFERENCES booking_slots (id);

ALTER TABLE invoices ADD COLUMN labour_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE invoices ADD COLUMN parts_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE invoices ADD COLUMN additional_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00;

ALTER TABLE payments ADD COLUMN transaction_reference VARCHAR(80) NULL;
ALTER TABLE payments ADD CONSTRAINT uk_payments_tx_ref UNIQUE (transaction_reference);

ALTER TABLE notifications ADD COLUMN retry_count INT NOT NULL DEFAULT 0;
ALTER TABLE notifications ADD COLUMN event_key VARCHAR(120) NULL;
ALTER TABLE notifications ADD CONSTRAINT uk_notifications_event_key UNIQUE (event_key);

CREATE INDEX idx_slots_center_date ON booking_slots (service_center_id, slot_date);
CREATE INDEX idx_bsh_booking ON booking_status_history (booking_id, changed_at);
CREATE INDEX idx_customers_phone ON customers (phone);
