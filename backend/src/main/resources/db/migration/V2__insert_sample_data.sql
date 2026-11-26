INSERT INTO hotel (name, location, description, amenities, image_url) VALUES
('The Taj Mahal Palace', 'Mumbai', 'Iconic luxury hotel on the waterfront.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Concierge,Airport Transfer', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('The Leela Palace', 'New Delhi', 'Palatial luxury in the diplomatic enclave.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Business Center,Valet Parking', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('ITC Grand Chola', 'Chennai', 'Grand heritage hotel in the heart of Chennai.', 'WiFi,Swimming Pool,Spa,Multiple Restaurants,Bar,Gym,Shopping Arcade', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Wildflower Hall', 'Shimla', 'Mountain retreat nestled in cedar forests.', 'WiFi,Mountain View,Spa,Restaurant,Fireplace,Trekking,Yoga', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('Taj Lake Palace', 'Udaipur', 'Floating marble palace on Lake Pichola.', 'WiFi,Lake View,Swimming Pool,Spa,Restaurant,Bar,Boat Ride', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800');

INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms) VALUES
(1, 'Deluxe Sea View', 15000.00, 8),
(2, 'Royal Suite', 22000.00, 5),
(3, 'Grand Luxury Room', 9500.00, 12),
(4, 'Cedar Suite', 18000.00, 6),
(5, 'Lake View Room', 25000.00, 4);
