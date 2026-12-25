-- Which ad an order came from, so sales can be counted per campaign and per guide.
-- Every column is optional: existing orders and buyers who came without an ad leave them empty.
alter table public.orders
  add column ad_source text check (char_length(ad_source) <= 200),
  add column ad_campaign text check (char_length(ad_campaign) <= 200),
  add column ad_name text check (char_length(ad_name) <= 200),
  -- TikTok's own ids for the click and the browser. They name no one.
  add column tiktok_click_id text check (char_length(tiktok_click_id) <= 1000),
  add column tiktok_browser_id text check (char_length(tiktok_browser_id) <= 200),
  -- When TikTok accepted the purchase, so it is reported once.
  add column tiktok_reported_at timestamptz;
