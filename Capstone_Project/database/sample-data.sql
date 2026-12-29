-- =============================================================================
-- Online Shopping & E-Commerce Platform — Sample Seed Data (Non-Secret)
-- Note: User accounts are seeded securely on startup by AuthServiceApplication
--       using BCrypt PasswordEncoder so no credentials are stored in SQL files.
-- =============================================================================

USE ecommerce_auth;

INSERT IGNORE INTO roles (name) VALUES ('ADMIN'), ('CUSTOMER');

USE ecommerce_product;

INSERT IGNORE INTO categories (id, name, description, is_active, created_at, updated_at) VALUES
(1, 'Electronics', 'Wireless audio, smart devices, and work tech', TRUE, NOW(), NOW()),
(2, 'Bags', 'Durable packs and everyday carry', TRUE, NOW(), NOW()),
(3, 'Home', 'Ceramic tableware and home essentials', TRUE, NOW(), NOW()),
(4, 'Lighting', 'Warm architectural lamps for desk and living', TRUE, NOW(), NOW());

INSERT IGNORE INTO products (id, name, description, category, price, stock, image_url, status, average_rating, review_count, is_active, created_at, updated_at) VALUES
(1, 'Studio Wireless Headphones', 'Active noise-cancelling over-ear headphones with 35h battery and aluminum yoke.', 'Electronics', 149.99, 18, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=720', 'ACTIVE', 4.8, 12, TRUE, NOW(), NOW()),
(2, 'Everyday Commuter Backpack', 'Water-resistant ballistic nylon backpack with padded 16-inch laptop compartment.', 'Bags', 64.99, 25, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=720', 'ACTIVE', 4.6, 8, TRUE, NOW(), NOW()),
(3, 'Artisan Ceramic Coffee Set', 'Hand-glazed stoneware pour-over carafe, cup, and matching saucer set.', 'Home', 38.50, 32, 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=720', 'ACTIVE', 4.9, 19, TRUE, NOW(), NOW()),
(4, 'Architectural Desk Lamp', 'Adjustable matte-navy LED task lamp with warm 3000K dimmable illumination.', 'Lighting', 72.00, 12, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=720', 'ACTIVE', 4.7, 6, TRUE, NOW(), NOW()),
(5, 'Heavyweight Canvas Tote', 'Structured 18oz organic cotton tote with interior zip pocket and leather straps.', 'Bags', 34.00, 40, 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=720', 'ACTIVE', 4.5, 5, TRUE, NOW(), NOW()),
(6, 'Compact Bluetooth Speaker', 'Anodized aluminum portable speaker with 360-degree room-filling acoustic driver.', 'Electronics', 89.00, 15, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=720', 'ACTIVE', 4.7, 9, TRUE, NOW(), NOW()),
(7, 'Mechanical Wireless Keyboard', 'Low-profile tactile mechanical keyboard with multi-device Bluetooth 5.1 pairing.', 'Electronics', 119.00, 14, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=720', 'ACTIVE', 4.8, 14, TRUE, NOW(), NOW()),
(8, 'Glass Ambient Table Lantern', 'Cordless frosted-glass ambient light with USB-C fast charging and 3 brightness tiers.', 'Lighting', 54.00, 4, 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=720', 'ACTIVE', 4.4, 3, TRUE, NOW(), NOW());

INSERT IGNORE INTO product_images (id, product_id, image_url, display_order, is_primary) VALUES
(1, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=720', 0, TRUE),
(2, 1, 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=720', 1, FALSE),
(3, 2, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=720', 0, TRUE),
(4, 2, 'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=720', 1, FALSE),
(5, 3, 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=720', 0, TRUE),
(6, 4, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=720', 0, TRUE);

USE ecommerce_inventory;

INSERT IGNORE INTO inventory_items (id, version, product_id, product_name, quantity, reserved_quantity, low_stock_threshold, updated_at) VALUES
(1, 0, 1, 'Studio Wireless Headphones', 18, 0, 5, NOW()),
(2, 0, 2, 'Everyday Commuter Backpack', 25, 0, 5, NOW()),
(3, 0, 3, 'Artisan Ceramic Coffee Set', 32, 0, 5, NOW()),
(4, 0, 4, 'Architectural Desk Lamp', 12, 0, 5, NOW()),
(5, 0, 5, 'Heavyweight Canvas Tote', 40, 0, 5, NOW()),
(6, 0, 6, 'Compact Bluetooth Speaker', 15, 0, 5, NOW()),
(7, 0, 7, 'Mechanical Wireless Keyboard', 14, 0, 5, NOW()),
(8, 0, 8, 'Glass Ambient Table Lantern', 4, 0, 5, NOW());
