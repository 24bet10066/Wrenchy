-- Older repairs and bookings can exist without a completion photo.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS completion_photo_url TEXT;
