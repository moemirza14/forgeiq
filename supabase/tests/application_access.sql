begin;

select set_config('request.jwt.claim.sub', id::text, true)
from auth.users
where email = 'developer@forgeiq.example';

set local role authenticated;

do $$
begin
    if not exists (
        select 1 from public.applications
        where id = 'APP-002'
    ) then
        raise exception 'Developer cannot access own application';
    end if;

    if not exists (
        select 1 from public.applications
        where name = 'Onboarding Tracker'
    ) then
        raise exception 'Registered application was not persisted';
    end if;

    if exists (
        select 1 from public.applications
        where owner_id is distinct from auth.uid()
    ) then
        raise exception 'Developer can access another owners application';
    end if;

    if has_column_privilege(
        current_user, 'public.applications', 'status', 'UPDATE'
    ) then
        raise exception 'Developer can modify application status';
    end if;

    if has_column_privilege(
        current_user, 'public.applications', 'status', 'INSERT'
    ) then
        raise exception 'Developer can assign application status';
    end if;
end $$;

reset role;

select set_config('request.jwt.claim.sub', id::text, true)
from auth.users
where email = 'security@forgeiq.example';

set local role authenticated;

do $$
begin
    if (
        select count(*) from public.applications
        where id in ('APP-001', 'APP-002', 'APP-003')
    ) <> 3 then
        raise exception 'Reviewer cannot see corporate application inventory';
    end if;
end $$;

rollback;

select 'All six application access checks passed' as result;
