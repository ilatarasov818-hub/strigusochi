-- The barbershop's YCLIENTS record behind a booking (when the schedule comes from YCLIENTS):
-- id and hash are what the public API needs to cancel it.
ALTER TABLE bookings ADD COLUMN yclients_id INTEGER;
ALTER TABLE bookings ADD COLUMN yclients_hash TEXT;
