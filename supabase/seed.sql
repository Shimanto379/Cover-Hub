-- Seed categories for all 8 document types
INSERT INTO public.categories (slug, name_en, name_bn, sort_order)
VALUES
  ('assignment', 'Assignment', 'অ্যাসাইনমেন্ট', 1),
  ('lab-report', 'Lab Report', 'ল্যাব রিপোর্ট', 2),
  ('project', 'Project', 'প্রজেক্ট', 3),
  ('thesis', 'Thesis', 'থিসিস', 4),
  ('internship-report', 'Internship Report', 'ইন্টার্নশিপ রিপোর্ট', 5),
  ('application', 'Application', 'আবেদনপত্র', 6),
  ('cover-letter', 'Cover Letter', 'কভার লেটার', 7),
  ('custom', 'Custom', 'কাস্টম', 8)
ON CONFLICT (slug) DO UPDATE SET
  name_en = EXCLUDED.name_en,
  name_bn = EXCLUDED.name_bn,
  sort_order = EXCLUDED.sort_order;
