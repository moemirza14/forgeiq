begin;

create table public.governance_reports (
    id uuid primary key default gen_random_uuid(),

    application_id text not null
        references public.applications(id)
        on delete restrict,

    commit_sha text not null
        check (commit_sha ~ '^[a-f0-9]{40}$'),

    report_type text not null
        check (report_type in ('assessment', 'policy')),

    status text not null default 'running'
        check (status in ('running', 'completed', 'failed')),

    payload jsonb,

    requested_by uuid
        references public.profiles(id)
        on delete set null,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    unique (application_id, commit_sha, report_type),

    check (
        (status = 'completed' and payload is not null)
        or
        (status in ('running', 'failed') and payload is null)
    )
);

alter table public.governance_reports
enable row level security;

revoke all on public.governance_reports
from public, anon, authenticated;

grant select on public.governance_reports to authenticated;

grant select, insert, update on public.governance_reports
to service_role;

create policy "Employees can read reports for accessible applications"
on public.governance_reports
for select
to authenticated
using (
    exists (
        select 1
        from public.applications a
        where a.id = governance_reports.application_id
    )
);

commit;
