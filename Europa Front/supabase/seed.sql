insert into public.trips (id, owner_id, title, start_date, end_date, base_currency, budget)
select '00000000-0000-0000-0000-000000000001', auth.uid(), 'Europa 2026', '2026-12-18', '2027-01-10', 'EUR', 2050
where auth.uid() is not null;

insert into public.trips (id, owner_id, title, start_date, end_date, base_currency, budget)
select '00000000-0000-0000-0000-000000000002', auth.uid(), 'Europa en pareja', '2027-02-23', '2027-03-25', 'EUR', 4500
where auth.uid() is not null;
