-- Activa Row Level Security en las tablas creadas después de `enable_rls`
-- (cuentas, calendario de OpenF1 y cronometría), que disparó el aviso de
-- seguridad de Supabase de diciembre de 2026.
--
-- Mismo criterio que la migración de agosto: sin políticas. Prisma entra como
-- dueño de las tablas e ignora RLS; la API REST de Supabase no ve ninguna fila.
-- `_prisma_migrations` sigue fuera a propósito (ver aquella migración).

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "verification_tokens" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "openf1_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "cronometria_sesiones" ENABLE ROW LEVEL SECURITY;
