-- Insert categories

INSERT INTO categories (name, sort_order)
VALUES 
  ('Burgers', 1),
    ('Sides', 2),
    ('Drinks', 3),
    ('Combos', 4);

    -- Insert menu items
    
    INSERT INTO menu_items (category_id, name, description, price, is_veg, is_available, is_featured)
    VALUES
    (1, 'Classic Veg Burger', 'Crispy vegetable patty with fresh lettuce and sauce', 99.00, TRUE, TRUE, TRUE),
(1, 'Cheese Burger', 'Veg patty topped with melted cheese', 129.00, TRUE, TRUE, TRUE),
(1, 'Paneer Tikka Burger', 'Grilled paneer with spicy tikka sauce', 159.00, TRUE, TRUE, FALSE),

(2, 'French Fries', 'Crispy golden salted fries', 79.00, TRUE, TRUE, TRUE),
(2, 'Peri Peri Fries', 'French fries tossed in peri peri seasoning', 99.00, TRUE, TRUE, FALSE),
(2, 'Cheese Garlic Bread', 'Toasted garlic bread with melted cheese', 119.00, TRUE, TRUE, FALSE),

(3, 'Cold Coffee', 'Chilled coffee blended with milk', 89.00, TRUE, TRUE, TRUE),
(3, 'Chocolate Milkshake', 'Creamy chocolate milkshake', 119.00, TRUE, TRUE, FALSE),
(3, 'Fresh Lime Soda', 'Refreshing lime soda', 59.00, TRUE, TRUE, FALSE),

(4, 'Classic Burger Combo', 'Classic veg burger with fries and cold drink', 199.00, TRUE, TRUE, TRUE),
(4, 'Cheese Burger Combo', 'Cheese burger with fries and cold drink', 229.00, TRUE, TRUE, FALSE),
(4, 'Paneer Burger Combo', 'Paneer tikka burger with fries and cold drink', 259.00, TRUE, TRUE, FALSE);

-- Insert admin user

INSERT INTO users (name,email,phone,password_hash, role)
VALUES (
    'Admin',
    'admin@burgershop.com',
    '9999999999',
    '$2b$10$2jrsDjERn9mEI.P5PDXmsuW/cI.19/X0sQ3qSDR24ZFHn6cH/jGkC',
    'ADMIN'
)