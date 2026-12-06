-- V2__seed_initial_data.sql
-- Seed non-sensitive catalog data: service centers, services, and mechanics.
-- Note: Admin accounts are NEVER seeded in SQL; initial admin is bootstrapped securely via environment configuration.

INSERT INTO service_centers (code, name, address, city, phone, email, opening_time, closing_time, active, created_at, updated_at)
VALUES
    ('AC-HUB-01', 'AutoCare Central Hub', '142 Motorway Avenue, Industrial Estate', 'Bengaluru', '+91-80-4000-1100', 'central@autocare.local', '08:00', '20:00', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('AC-WEST-02', 'AutoCare Express West', '78 Link Road, Westside Plaza', 'Mumbai', '+91-22-4000-2200', 'west@autocare.local', '08:30', '19:30', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO services (code, name, description, vehicle_type, base_price, estimated_duration_minutes, active, created_at, updated_at)
VALUES
    ('CAR-GEN-SVC', 'Periodic Full Car Service', 'Engine oil & filter change, air filter check, fluid top-up, 40-point safety inspection.', 'CAR', 3499.00, 180, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('CAR-BRAKE', 'Car Brake & Rotor Overhaul', 'Front and rear brake pad inspection/replacement, brake fluid bleed and rotor check.', 'CAR', 2499.00, 120, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('CAR-AC-SVC', 'Car AC Cooling & Gas Refill', 'AC compressor inspection, evaporator cleaning, cabin filter replacement and refrigerant recharge.', 'CAR', 1999.00, 90, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('CAR-ALIGN', 'Wheel Alignment & Balancing', '4-wheel computerized laser alignment and dynamic wheel balancing.', 'CAR', 1299.00, 60, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('BIKE-GEN-SVC', 'Periodic Full Bike Service', 'Engine oil change, chain lubrication & tensioning, brake check and spark plug inspection.', 'BIKE', 999.00, 90, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('BIKE-CHAIN', 'Bike Chain & Sprocket Kit', 'Complete chain set cleaning, tension calibration or replacement and gear check.', 'BIKE', 1499.00, 75, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('ALL-DETAIL', 'Exterior Foam Wash & Interior Detailing', 'Deep exterior foam wash, wax polish, vacuuming and dashboard sanitization.', 'ALL', 899.00, 60, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('ALL-DIAG', 'OBD & Electrical Diagnostics', 'Full computerized ECU fault-code scanning, battery health & alternator load test.', 'ALL', 799.00, 45, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

INSERT INTO mechanics (employee_code, full_name, phone, email, specialization, service_center_id, available, active, created_at, updated_at)
VALUES
    ('MECH-101', 'Rajesh Kumar', '+91-98100-11001', 'rajesh.k@autocare.local', 'Engine & Transmission (Car)', 1, TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('MECH-102', 'Vikram Nair', '+91-98100-11002', 'vikram.n@autocare.local', 'Electrical & Diagnostics', 1, TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('MECH-103', 'Arjun Mehta', '+91-98100-11003', 'arjun.m@autocare.local', 'Two-Wheeler Specialist (Bike)', 1, TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('MECH-104', 'Suresh Patil', '+91-98100-11004', 'suresh.p@autocare.local', 'Brakes, Suspension & Alignment', 2, TRUE, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
