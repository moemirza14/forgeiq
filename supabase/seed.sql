insert into public.profiles (
    id,
    full_name,
    department,
    role
)
select
    u.id,
    employee.full_name,
    employee.department,
    employee.role
from auth.users u
join (
    values
        (
            'developer@forgeiq.example',
            'Alex Morgan',
            'Human Resources',
            'citizen_developer'
        ),
        (
            'security@forgeiq.example',
            'Priya Shah',
            'Information Security',
            'security_reviewer'
        ),
        (
            'platform@forgeiq.example',
            'Sam Taylor',
            'Platform Engineering',
            'platform_engineer'
        )
) as employee(email, full_name, department, role)
on u.email = employee.email
on conflict (id) do nothing;
