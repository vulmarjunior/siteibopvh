import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { PrismaClient } from '@prisma/client';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { createPublicEbdRouter } from '../ebd.js';

const lessonSummary = {
  id: 'lesson-1',
  number: 1,
  slug: 'licao-1',
  title: 'Lição 1',
  baseText: 'Romanos 1:1-8',
  startPage: 16,
  endPage: 22,
  status: 'PUBLISHED',
};

const lessonRow = {
  ...lessonSummary,
  editionId: 'edition-1',
  introduction: ['Introdução.'],
  sections: [],
  questions: [],
  dailyReadings: [],
  figures: [],
  sourceHash: null,
  reviewedBy: null,
  reviewedAt: null,
  publishedAt: new Date('2026-10-27T12:00:00Z'),
  publishedBy: 'editor@exemplo.com',
  createdAt: new Date('2026-10-27T12:00:00Z'),
  updatedAt: new Date('2026-10-27T12:00:00Z'),
  cycleEntries: [{ cycleId: 'cycle-1' }],
};

const cycleRow = {
  id: 'cycle-1',
  editionId: 'edition-1',
  slug: 'adultos-2026-11-29',
  className: 'Adultos',
  startsOn: new Date('2026-11-29T00:00:00Z'),
  weekday: 0,
  anchorRevision: 1,
  status: 'PUBLISHED',
  publishedAt: new Date('2026-10-28T02:29:05Z'),
  publishedBy: 'editor@exemplo.com',
  createdAt: new Date('2026-10-27T12:00:00Z'),
  updatedAt: new Date('2026-10-28T02:29:05Z'),
  edition: {
    id: 'edition-1',
    slug: '2022-1t-adultos',
    editorialPeriod: null,
    publisher: 'Convenção Batista Fluminense',
    year: 2022,
    quarter: 1,
    className: 'Adultos',
    title: 'Revista de Jovens e Adultos',
    issue: 72,
    volume: 18,
    pdfAssets: [{ fileName: 'revista.pdf', sizeBytes: 4_850_159, pageCount: 119 }],
  },
  schedule: [
    {
      lessonNumber: 1,
      exceptionKind: 'RULE',
      scheduledOn: null,
      adjustedAtRevision: null,
      lesson: lessonSummary,
    },
  ],
};

function fakePrisma() {
  return {
    ebdCycle: {
      findMany: vi.fn(async () => [cycleRow]),
      findUnique: vi.fn(async () => cycleRow),
    },
    ebdLesson: {
      findFirst: vi.fn(async () => lessonRow),
    },
    ebdPdfAsset: {
      findFirst: vi.fn(async () => null),
    },
  };
}

async function request(prisma: ReturnType<typeof fakePrisma>, path: string) {
  const app = express();
  app.use('/api/ebd', createPublicEbdRouter(prisma as unknown as PrismaClient));
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/ebd${path}`);
    return {
      status: response.status,
      cacheControl: response.headers.get('cache-control'),
      body: (await response.json()) as any,
    };
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe('rotas públicas da EBD', () => {
  it('serve os ciclos com cache de CDN', async () => {
    const prisma = fakePrisma();
    const response = await request(prisma, '/cycles');

    expect(response.status).toBe(200);
    expect(response.cacheControl).toContain('s-maxage=300');
    expect(response.cacheControl).toContain('stale-while-revalidate=600');
    expect(response.body.cycles[0].slug).toBe('adultos-2026-11-29');
    expect(response.body.cycles[0].edition.slug).toBe('2022-1t-adultos');
  });

  it('serve a lição com cache e sem consulta extra ao PDF', async () => {
    const prisma = fakePrisma();
    const response = await request(prisma, '/lessons/licao-1');

    expect(response.status).toBe(200);
    expect(response.cacheControl).toContain('s-maxage=300');
    expect(response.body.lesson.pdf.fileName).toBe('revista.pdf');
    expect(response.body.lesson.edition.slug).toBe('2022-1t-adultos');
    expect(prisma.ebdPdfAsset.findFirst).not.toHaveBeenCalled();
  });
});
