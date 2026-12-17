begin;

create table public.profiles (
    id uuid primary key references auth.users(id)
        on delete cascade,

    full_name text not null,

    department text not null,

    role text not null check (
        role in (
            'citizen_developer',
            'security_reviewer',
            'platform_engineer'
        )
    ),

    created_at timestamptz not null default now()
);

alter table public.profiles
enable row level security;

revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;

create policy "Users can read their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

commit;
