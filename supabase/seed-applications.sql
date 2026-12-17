begin;

insert into public.applications (
    id, name, description, department, owner,
    data_classification, risk, status
)
values
(
    'APP-001',
    'Expense Calculator',
    'Calculate departmental expenses without accessing sensitive corporate systems.',
    'Finance',
    'James Wilson',
    'Internal',
    'low',
    'eligible'
),
(
    'APP-003',
    'Trading Assistant',
    'Application requesting write access to production trading systems.',
    'Investment',
    'David Morgan',
    'Restricted',
    'prohibited',
    'blocked'
)
on conflict (id) do nothing;

insert into public.applications (
    id, name, description, department, owner_id,
    owner, data_classification, risk, status
)
select
    'APP-002',
    'PeopleAssist',
    'Employee onboarding and HR policy assistant using approved corporate information.',
    'HR',
    p.id,
    p.full_name,
    'Confidential',
    'medium',
    'in_review'
from public.profiles p
join auth.users u on u.id = p.id
where u.email = 'developer@forgeiq.example'
on conflict (id) do nothing;

commit;

select id, name, owner, status, owner_id is not null as linked_owner
from public.applications
order by id;
