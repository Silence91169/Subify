alter table public.subscriptions enable row level security;

drop policy if exists "Users can read their subscriptions" on public.subscriptions;
drop policy if exists "Users can create their subscriptions" on public.subscriptions;
drop policy if exists "Users can update their subscriptions" on public.subscriptions;
drop policy if exists "Users can delete their subscriptions" on public.subscriptions;

create policy "Users can read their subscriptions"
on public.subscriptions for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their subscriptions"
on public.subscriptions for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their subscriptions"
on public.subscriptions for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their subscriptions"
on public.subscriptions for delete
to authenticated
using ((select auth.uid()) = user_id);

create index if not exists subscriptions_user_renewal_idx
on public.subscriptions (user_id, renewal_date);
