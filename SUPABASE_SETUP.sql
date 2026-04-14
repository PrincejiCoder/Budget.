-- 1. Create Tables

-- Extensions
create extension if not exists "uuid-ossp";

-- Transactions Table
create table if not exists transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) not null,
  amount numeric not null,
  type text check (type in ('income','expense')) not null,
  category text,
  note text,
  extra jsonb default '{}'::jsonb,
  date date default current_date,
  created_at timestamp with time zone default now()
);

-- Categories Table
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id), -- nullable for default categories
  name text not null,
  icon text, -- optional visual
  color text -- optional visual
);

-- Budgets Table
create table if not exists budgets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) not null,
  amount numeric not null,
  category text, -- can be null for overall budget
  month text not null -- e.g. "2024-04"
);

-- 2. Enable Row Level Security (RLS)

alter table transactions enable row level security;
alter table categories enable row level security;
alter table budgets enable row level security;

-- 3. RLS Policies

-- Transactions policies
create policy "Users can view their own transactions" 
on transactions for select 
using (auth.uid() = user_id);

create policy "Users can insert their own transactions" 
on transactions for insert 
with check (auth.uid() = user_id);

create policy "Users can update their own transactions" 
on transactions for update 
using (auth.uid() = user_id);

create policy "Users can delete their own transactions" 
on transactions for delete 
using (auth.uid() = user_id);

-- Categories policies
create policy "Users can view default categories and their own" 
on categories for select 
using (user_id is null or auth.uid() = user_id);

create policy "Users can insert their own categories" 
on categories for insert 
with check (auth.uid() = user_id);

-- Budgets policies
create policy "Users can view their own budgets" 
on budgets for select 
using (auth.uid() = user_id);

create policy "Users can manage their own budgets" 
on budgets for all 
using (auth.uid() = user_id);

-- 4. Initial Seed (Optional: Default Categories)
insert into categories (name) values 
('Food'), ('Transport'), ('Shopping'), ('Bills'), ('Entertainment'), ('Other')
on conflict do nothing;
