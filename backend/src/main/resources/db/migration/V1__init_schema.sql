-- V1__init_schema.sql
-- Core schema for AutoCare Vehicle Service Booking Management System

CREATE TABLE admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ADMIN',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_admins_username UNIQUE (username),
    CONSTRAINT uk_admins_email UNIQUE (email)
);

CREATE TABLE vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_number VARCHAR(20) NOT NULL,
    vehicle_type VARCHAR(20) NOT NULL,
    brand VARCHAR(60) NOT NULL,
    model VARCHAR(80) NOT NULL,
    manufacture_year INT NULL,
    color VARCHAR(40) NULL,
    customer_name VARCHAR(100) NULL,
    customer_contact VARCHAR(20) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_vehicles_number UNIQUE (vehicle_number)
);

CREATE TABLE service_centers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL,
    name VARCHAR(120) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NULL,
    opening_time VARCHAR(10) NOT NULL,
    closing_time VARCHAR(10) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_service_centers_code UNIQUE (code)
);

CREATE TABLE services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT NULL,
    vehicle_type VARCHAR(20) NOT NULL DEFAULT 'ALL',
    base_price DECIMAL(10, 2) NOT NULL,
    estimated_duration_minutes INT NOT NULL DEFAULT 60,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_services_code UNIQUE (code)
);

CREATE TABLE mechanics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(30) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120) NULL,
    specialization VARCHAR(100) NOT NULL,
    service_center_id BIGINT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_mechanics_code UNIQUE (employee_code),
    CONSTRAINT fk_mechanics_center FOREIGN KEY (service_center_id) REFERENCES service_centers (id)
);

CREATE TABLE service_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(32) NOT NULL,
    vehicle_id BIGINT NOT NULL,
    service_center_id BIGINT NULL,
    booking_date DATE NOT NULL,
    expected_dropoff_at DATETIME NOT NULL,
    expected_pickup_at DATETIME NOT NULL,
    actual_received_at DATETIME NULL,
    actual_service_start_at DATETIME NULL,
    actual_service_completion_at DATETIME NULL,
    actual_delivered_at DATETIME NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    customer_contact VARCHAR(20) NULL,
    notes TEXT NULL,
    progress_notes TEXT NULL,
    rejection_reason VARCHAR(500) NULL,
    estimated_total DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_bookings_reference UNIQUE (booking_reference),
    CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id),
    CONSTRAINT fk_bookings_center FOREIGN KEY (service_center_id) REFERENCES service_centers (id)
);

CREATE TABLE booking_services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    service_id BIGINT NOT NULL,
    service_name_snapshot VARCHAR(120) NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    duration_minutes INT NOT NULL,
    CONSTRAINT fk_bs_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_bs_service FOREIGN KEY (service_id) REFERENCES services (id),
    CONSTRAINT uk_booking_service_pair UNIQUE (booking_id, service_id)
);

CREATE TABLE mechanic_assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    mechanic_id BIGINT NOT NULL,
    assigned_by BIGINT NULL,
    assigned_at DATETIME NOT NULL,
    notes VARCHAR(500) NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_ma_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_ma_mechanic FOREIGN KEY (mechanic_id) REFERENCES mechanics (id),
    CONSTRAINT fk_ma_admin FOREIGN KEY (assigned_by) REFERENCES admins (id)
);

CREATE TABLE service_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    previous_status VARCHAR(30) NULL,
    new_status VARCHAR(30) NOT NULL,
    changed_by VARCHAR(100) NOT NULL,
    changed_at DATETIME NOT NULL,
    remarks VARCHAR(500) NULL,
    CONSTRAINT fk_history_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id) ON DELETE CASCADE
);

CREATE TABLE invoices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(32) NOT NULL,
    booking_id BIGINT NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 18.00,
    tax_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(25) NOT NULL DEFAULT 'UNPAID',
    issued_at DATETIME NOT NULL,
    due_at DATETIME NULL,
    notes VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT uk_invoices_number UNIQUE (invoice_number),
    CONSTRAINT uk_invoices_booking UNIQUE (booking_id),
    CONSTRAINT fk_invoices_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id)
);

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT NOT NULL,
    payment_reference VARCHAR(40) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    status VARCHAR(25) NOT NULL DEFAULT 'SUCCESS',
    paid_at DATETIME NOT NULL,
    remarks VARCHAR(255) NULL,
    CONSTRAINT uk_payments_reference UNIQUE (payment_reference),
    CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id)
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NULL,
    recipient VARCHAR(120) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SENT',
    created_at DATETIME NOT NULL,
    sent_at DATETIME NULL,
    CONSTRAINT fk_notifications_booking FOREIGN KEY (booking_id) REFERENCES service_bookings (id) ON DELETE SET NULL
);

CREATE INDEX idx_vehicles_type ON vehicles (vehicle_type);
CREATE INDEX idx_bookings_vehicle ON service_bookings (vehicle_id);
CREATE INDEX idx_bookings_date ON service_bookings (booking_date);
CREATE INDEX idx_bookings_status ON service_bookings (status);
CREATE INDEX idx_bookings_vehicle_window ON service_bookings (vehicle_id, expected_dropoff_at, expected_pickup_at);
CREATE INDEX idx_history_booking ON service_history (booking_id, changed_at);
CREATE INDEX idx_ma_booking ON mechanic_assignments (booking_id, active);
CREATE INDEX idx_invoices_status ON invoices (payment_status);
