import { PrismaClient } from '@prisma/client';
import { ensureEbdSchema } from '../../src/api/ebd-schema.js';

/**
 * Bootstrap manual do schema da EBD Digital.
 *
 * Uso local/novo banco:
 *   npm run db:ensure-ebd
 *
 * Assume banco vazio/novo. Em banco existente, aplique as migrations
 * (`20261130120000_ebd_schema_idempotente` e
 * `20261130130000_ebd_editorial_period`); este script não roda no deploy.
 */
const prisma = new PrismaClient();

async function main() {
  await ensureEbdSchema(prisma);
  console.log('[EBD] Schema verificado/criado.');
}

main()
  .catch((error) => {
    console.error('[EBD] Falha ao verificar o schema:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
