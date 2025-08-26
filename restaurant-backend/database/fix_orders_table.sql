-- Add missing columns to orders table
ALTER TABLE orders 
ADD COLUMN reservation_id INTEGER REFERENCES reservations(id),
ADD COLUMN table_id INTEGER REFERENCES tables(id);

-- Add indexes for better performance
CREATE INDEX idx_orders_reservation_id ON orders(reservation_id);
CREATE INDEX idx_orders_table_id ON orders(table_id);
