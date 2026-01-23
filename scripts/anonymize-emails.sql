BEGIN;

-- 1) Correos objetivo (agrega/quita aquí)
CREATE TEMP TABLE tmp_target_emails(email text primary key);
INSERT INTO tmp_target_emails(email)
VALUES ('juansebas7011@gmail.com'), ('amaxoftcolombia@gmail.com')
ON CONFLICT DO NOTHING;

-- 2) Usuarios objetivo (por email en users)
CREATE TEMP TABLE tmp_target_users AS
SELECT id
FROM public.users u
JOIN tmp_target_emails t ON u.email = t.email;

-- 3) Anonimizar users
UPDATE public.users u
SET email = CONCAT('anon+', u.id, '@example.invalid'),
    "emailVerified" = NULL,
    "updatedAt" = NOW()
WHERE u.id IN (SELECT id FROM tmp_target_users);

-- 4) Anonimizar profiles
UPDATE public.profiles p
SET email = CONCAT('anon+', p."userId", '@example.invalid'),
    "legalRepresentativeEmail" = CASE
      WHEN p."legalRepresentativeEmail" IN (SELECT email FROM tmp_target_emails)
      THEN NULL
      ELSE p."legalRepresentativeEmail"
    END,
    "updatedAt" = NOW()
WHERE p."userId" IN (SELECT id FROM tmp_target_users)
   OR p.email IN (SELECT email FROM tmp_target_emails)
   OR p."legalRepresentativeEmail" IN (SELECT email FROM tmp_target_emails);

-- 5) Anonimizar tenants
UPDATE public.tenants t
SET email = CONCAT('anon-tenant+', t.id, '@example.invalid'),
    "updatedAt" = NOW()
WHERE t."userId" IN (SELECT id FROM tmp_target_users)
   OR t.email IN (SELECT email FROM tmp_target_emails);

-- 6) Anonimizar invitaciones tenant
UPDATE public.tenant_invitations ti
SET email = CONCAT('anon-invite+', ti.id, '@example.invalid')
WHERE ti.email IN (SELECT email FROM tmp_target_emails);

-- 7) Anonimizar cotizaciones
UPDATE public.quotations q
SET "clientEmail" = CONCAT('anon-quote+', q.id, '@example.invalid')
WHERE q."clientEmail" IN (SELECT email FROM tmp_target_emails);

UPDATE public.quotations q
SET "temporaryEmail" = CONCAT('anon-quote+', q.id, '@example.invalid')
WHERE q."temporaryEmail" IN (SELECT email FROM tmp_target_emails);

-- 8) Anonimizar Neon Auth (si aplica)
UPDATE neon_auth."user" u
SET email = CONCAT('anon-auth+', u.id, '@example.invalid')
WHERE u.email IN (SELECT email FROM tmp_target_emails);

UPDATE neon_auth.invitation i
SET email = CONCAT('anon-invite+', i.id, '@example.invalid')
WHERE i.email IN (SELECT email FROM tmp_target_emails);

COMMIT;
