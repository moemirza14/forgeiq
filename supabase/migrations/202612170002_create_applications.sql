begin;

create table public.applications (
    id text primary key default (
        'APP-' || upper(replace(gen_random_uuid()::text, '-', ''))
    ),

    name text not null
        check (length(trim(name)) between 1 and 80),

    description text not null
        check (length(trim(description)) between 1 and 1000),

    department text not null check (
        department in ('HR', 'Finance', 'Legal', 'Operations', 'Investment')
    ),

    owner_id uuid references public.profiles(id)
        on delete set null,

    owner text not null,

    data_classification text not null check (
        data_classification in ('Internal', 'Confidential', 'Restricted')
    ),

    framework text not null default 'Next.js',

    repository text check (
        repository is null or
        repository ~ '^https://github[.]com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/?$'
    ),

    risk text not null default 'unassessed'
        check (risk in ('unassessed', 'low', 'medium', 'prohibited')),

    status text not null default 'draft' check (
        status in (
            'draft', 'submitted', 'assessing',
            'eligible', 'in_review', 'approved',
            'blocked', 'deployed'
        )
    ),

    created_at timestamptz not null default now()
);

alter table public.applications
enable row level security;

revoke all on public.applications
from public, anon, authenticated;

grant select on public.applications to authenticated;

grant insert (
    name,
    description,
    department,
    owner_id,
    owner,
    data_classification,
    repository
) on public.applications to authenticated;

create policy "Employees can view authorized applications"
on public.applications
for select
to authenticated
using (
    owner_id = (select auth.uid())
    or exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
        and p.role in ('security_reviewer', 'platform_engineer')
    )
);

create policy "Citizen developers can register owned drafts"
on public.applications
for insert
to authenticated
with check (
    owner_id = (select auth.uid())
    and status = 'draft'
    and risk = 'unassessed'
    and repository is not null
    and exists (
        select 1
        from public.profiles p
        where p.id = (select auth.uid())
        and p.role = 'citizen_developer'
        and p.full_name = applications.owner
        and applications.department = case
            when p.department = 'Human Resources' then 'HR'
            else p.department
        end
    )
);

commit;
