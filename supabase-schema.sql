create extension if not exists pgcrypto;

create table if not exists public.products (
  id bigint primary key,
  name text not null,
  category text not null,
  price numeric not null default 0,
  old_price numeric,
  stock integer not null default 0,
  description text not null default '',
  image text default '',
  images text[] default '{}',
  icon text default 'fa-box',
  stars numeric default 4.5,
  rating_count integer default 0,
  specs text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.site_settings (
  id bigint primary key default 1,
  title text not null default 'Usman & Brothers',
  hero_description text default '',
  updated_at timestamptz default now()
);

create table if not exists public.orders (
  id bigint primary key,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text not null,
  payment_method text not null,
  items jsonb not null default '[]'::jsonb,
  total_amount numeric not null default 0,
  created_at timestamptz default now()
);

alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;

create policy if not exists "Allow public read on products" on public.products
  for select using (true);
create policy if not exists "Allow public insert/update on products" on public.products
  for all using (true) with check (true);

create policy if not exists "Allow public read on site_settings" on public.site_settings
  for select using (true);
create policy if not exists "Allow public insert/update on site_settings" on public.site_settings
  for all using (true) with check (true);

create policy if not exists "Allow public read on orders" on public.orders
  for select using (true);
create policy if not exists "Allow public insert/update on orders" on public.orders
  for all using (true) with check (true);

insert into public.site_settings (id, title, hero_description, updated_at)
values (1, 'Usman & Brothers – Paint, Sanitary & Electrical', 'Explore architectural finishes, high-coverage eco-paints, sanitary wares, and smart electrical fittings.', now())
on conflict (id) do nothing;

insert into public.products (id, name, category, price, old_price, stock, description, image, images, icon, stars, rating_count, specs, created_at, updated_at)
values
  (1, 'Premium Interior Emulsion (White)', 'Paint', 4599, 5500, 15, 'Luxurious matte finish interior emulsion paint with high coverage, stain resistance, and low VOC.', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'], 'fa-paint-roller', 4.8, 124, ARRAY['Stain Resistant', 'High Coverage', 'Low VOC', 'Washable Finish'], now(), now()),
  (2, 'Luxury Wall Tile Pack', 'Sanitary', 8299, 9500, 7, 'Premium ceramic tiles designed for elegant floors and feature walls in modern homes.', 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80'], 'fa-toilet', 4.6, 88, ARRAY['Anti Slip', 'Easy Clean', 'Water Resistant', 'Modern Finish'], now(), now()),
  (3, 'Smart LED Ceiling Light', 'Electrical', 2899, 3200, 20, 'Energy-saving LED lighting with a crisp glow and long operational life.', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80'], 'fa-lightbulb', 4.7, 74, ARRAY['Energy Saving', 'Warm Glow', 'Remote Ready', 'Low Heat'], now(), now()),
  (4, 'Designer Basin Mixer', 'Sanitary', 6499, 7200, 10, 'Stylish stainless steel mixer for elegant washbasins and premium bathrooms.', 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=80'], 'fa-faucet', 4.9, 103, ARRAY['Corrosion Resistant', 'Easy Installation', 'Modern Finish', 'Leak Proof'], now(), now()),
  (5, 'Weatherproof Outdoor Cable', 'Electrical', 1899, 2200, 18, 'Reliable cable solution for indoor and outdoor installations with durable insulation.', 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80', ARRAY['https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80'], 'fa-plug', 4.4, 59, ARRAY['Weatherproof', 'High Durability', 'Safe Wiring', 'Flexible Use'], now(), now()),
  (6, 'Eco Matte Paint Duo', 'Offers', 3999, 4800, 12, 'A budget-friendly pair of durable paints ideal for fresh, modern interiors.', 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=90', ARRAY['https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=90'], 'fa-paint-roller', 4.5, 67, ARRAY['Eco Friendly', 'Fast Dry', 'Low Odor', 'Excellent Coverage'], now(), now())
on conflict (id) do nothing;
