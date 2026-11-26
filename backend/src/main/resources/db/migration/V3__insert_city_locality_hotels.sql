-- Seed hotels and rooms across Mumbai, Bangalore, Chennai, Ahmedabad, and Lucknow (5 localities each)

INSERT INTO hotel (name, location, description, amenities, image_url) VALUES
-- Mumbai (5 localities)
('JW Marriott Juhu', 'Andheri West, Mumbai', 'Beachfront luxury retreat in Andheri West with infinity pools and ocean dining.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('The Lalit Mumbai', 'Andheri East, Mumbai', 'Grand atrium hotel minutes from the international airport in Andheri East.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Airport Transfer', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Taj Lands End', 'Bandra, Mumbai', 'Sea-facing luxury landmark overlooking the Arabian Sea in Bandra.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Sofitel Mumbai BKC', 'Bandra Kurla Complex, Mumbai', 'Contemporary French luxury in the heart of Bandra Kurla Complex.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Business Center', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('Abode Bombay', 'Colaba, Mumbai', 'Boutique heritage stay nestled in the historic lanes of Colaba.', 'WiFi,Spa,Restaurant,Concierge,Pet-Friendly', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800'),

-- Bangalore (5 localities)
('The Zuri Whitefield', 'Whitefield, Bangalore', 'Sleek urban resort in Bangalore''s premier tech corridor at Whitefield.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Crowne Plaza Electronic City', 'Electronic City, Bangalore', 'Modern business sanctuary with landscaped courtyards in Electronic City.', 'WiFi,Swimming Pool,Restaurant,Bar,Gym,Business Center', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Grand Mercure Koramangala', 'Koramangala, Bangalore', 'Stylish extended-stay suites in vibrant Koramangala.', 'WiFi,Swimming Pool,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('The Paul Bangalore', 'Indiranagar, Bangalore', 'All-suite boutique luxury steps away from Indiranagar''s dining scene.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('Taj MG Road', 'MG Road, Bangalore', 'Iconic five-star hospitality overlooking Ulsoor Lake on MG Road.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800'),

-- Chennai (5 localities)
('The Accord Metropolitan', 'T. Nagar, Chennai', 'Upscale city hotel in Chennai''s bustling shopping district of T. Nagar.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Radisson Blu Anna Nagar', 'Anna Nagar, Chennai', 'Contemporary comfort in the leafy residential hub of Anna Nagar.', 'WiFi,Swimming Pool,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('The Westin Velachery', 'Velachery, Chennai', 'Rejuvenating urban retreat with signature wellness amenities in Velachery.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Taj Wellington Mews', 'Adyar, Chennai', 'Luxury serviced residences set amidst tranquil gardens in Adyar.', 'WiFi,Swimming Pool,Spa,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('Novotel Chennai OMR', 'OMR, Chennai', 'Resort-style business hotel along Chennai''s IT Expressway on OMR.', 'WiFi,Swimming Pool,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800'),

-- Ahmedabad (5 localities)
('Taj Skyline Ahmedabad', 'SG Highway, Ahmedabad', 'Elevated luxury hotel with panoramic city views on SG Highway.', 'WiFi,Swimming Pool,Spa,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('Courtyard by Marriott Satellite', 'Satellite, Ahmedabad', 'Warm modern hospitality in the heart of Satellite.', 'WiFi,Swimming Pool,Spa,Restaurant,Gym', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('Hyatt Regency Navrangpura', 'Navrangpura, Ahmedabad', 'Riverside elegance near Sabarmati Riverfront in Navrangpura.', 'WiFi,Swimming Pool,Spa,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Pride Plaza Maninagar', 'Maninagar, Ahmedabad', 'Classic comfort and banquet hospitality near Kankaria Lake in Maninagar.', 'WiFi,Restaurant,Gym,Airport Transfer', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('DoubleTree by Hilton Prahlad Nagar', 'Prahlad Nagar, Ahmedabad', 'Refined urban stays in Ahmedabad''s corporate hub of Prahlad Nagar.', 'WiFi,Swimming Pool,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800'),

-- Lucknow (5 localities)
('Taj Mahal Lucknow', 'Gomti Nagar, Lucknow', 'Awadhi grandeur surrounded by manicured gardens in Gomti Nagar.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'),
('Clarks Avadh', 'Hazratganj, Lucknow', 'Heritage-inspired landmark hotel in central Hazratganj.', 'WiFi,Swimming Pool,Restaurant,Bar,Gym', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'),
('The Centrum Aliganj', 'Aliganj, Lucknow', 'Boutique wellness and leisure hotel in peaceful Aliganj.', 'WiFi,Swimming Pool,Spa,Restaurant,Gym,Pet-Friendly', 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'),
('Renaissance Indira Nagar', 'Indira Nagar, Lucknow', 'High-rise luxury with rooftop dining in Indira Nagar.', 'WiFi,Swimming Pool,Spa,Restaurant,Bar,Gym', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'),
('Lebua Lucknow', 'Aminabad, Lucknow', 'Art-deco heritage bungalow retreat near historic Aminabad.', 'WiFi,Spa,Restaurant,Bar,Concierge,Pet-Friendly', 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?w=800');

-- Seed one primary room type for each newly added hotel
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Deluxe Ocean Suite', 16500.00, 7 FROM hotel WHERE name = 'JW Marriott Juhu';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Executive Atrium Room', 11500.00, 10 FROM hotel WHERE name = 'The Lalit Mumbai';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Arabian Sea Suite', 19500.00, 6 FROM hotel WHERE name = 'Taj Lands End';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Luxury King Room', 14000.00, 9 FROM hotel WHERE name = 'Sofitel Mumbai BKC';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Heritage Studio', 8500.00, 5 FROM hotel WHERE name = 'Abode Bombay';

INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Premier Tech Suite', 11000.00, 8 FROM hotel WHERE name = 'The Zuri Whitefield';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Courtyard Deluxe Room', 8200.00, 12 FROM hotel WHERE name = 'Crowne Plaza Electronic City';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Executive Studio Suite', 9800.00, 7 FROM hotel WHERE name = 'Grand Mercure Koramangala';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Club Luxury Suite', 12500.00, 6 FROM hotel WHERE name = 'The Paul Bangalore';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Lakeview Heritage Room', 15500.00, 8 FROM hotel WHERE name = 'Taj MG Road';

INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Metropolitan Suite', 8800.00, 9 FROM hotel WHERE name = 'The Accord Metropolitan';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Superior City Room', 7600.00, 10 FROM hotel WHERE name = 'Radisson Blu Anna Nagar';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Heavenly Wellness Room', 12000.00, 7 FROM hotel WHERE name = 'The Westin Velachery';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Garden Residence Suite', 13500.00, 6 FROM hotel WHERE name = 'Taj Wellington Mews';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Premier Poolside Room', 7900.00, 11 FROM hotel WHERE name = 'Novotel Chennai OMR';

INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Skyline Luxury Room', 11200.00, 8 FROM hotel WHERE name = 'Taj Skyline Ahmedabad';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Deluxe King Room', 7800.00, 10 FROM hotel WHERE name = 'Courtyard by Marriott Satellite';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Riverfront Regency Suite', 10500.00, 7 FROM hotel WHERE name = 'Hyatt Regency Navrangpura';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Classic Deluxe Room', 5800.00, 12 FROM hotel WHERE name = 'Pride Plaza Maninagar';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Executive Corporate Room', 8400.00, 9 FROM hotel WHERE name = 'DoubleTree by Hilton Prahlad Nagar';

INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Awadhi Royal Room', 13000.00, 8 FROM hotel WHERE name = 'Taj Mahal Lucknow';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Heritage Deluxe Room', 7200.00, 10 FROM hotel WHERE name = 'Clarks Avadh';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Botanical Suite', 9200.00, 6 FROM hotel WHERE name = 'The Centrum Aliganj';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Skyline Club Room', 10800.00, 8 FROM hotel WHERE name = 'Renaissance Indira Nagar';
INSERT INTO room (hotel_id, room_type, price_per_night, total_rooms)
SELECT id, 'Art Deco Suite', 11500.00, 5 FROM hotel WHERE name = 'Lebua Lucknow';
