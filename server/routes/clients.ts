import { Router, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { clientPayloadSchema, extractFieldErrors } from '../../src/lib/validations.ts';
import {
  CLIENT_CATEGORIES,
  CLIENT_STATUSES,
  type ClientCategory,
  type ClientStatus,
  type SortField,
  type SortOrder,
} from '../../src/types/client.ts';
import {
  ClientNotFoundError,
  createClientRecord,
  deleteClientRecord,
  DuplicateEmailError,
  getClientById,
  getDashboardStats,
  getStorageMode,
  getSupabaseEnvStatus,
  isVercelEphemeralMode,
  listClients,
  resetDemoSeedData,
  updateClientRecord,
} from '../db.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_SORT_FIELDS: SortField[] = [
  'created_at',
  'updated_at',
  'first_name',
  'last_name',
  'company_name',
  'category',
  'status',
];

export const apiRouter = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  const envStatus = getSupabaseEnvStatus();
  res.json({
    ok: true,
    storageMode: getStorageMode(),
    isVercelEphemeral: isVercelEphemeralMode(),
    hasSupabaseUrl: envStatus.hasUrl,
    hasSupabaseKey: envStatus.hasKey,
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/stats', async (_req: Request, res: Response) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (err) {
    console.error('GET /api/stats error:', err);
    res.status(500).json({ error: 'Unable to load dashboard statistics' });
  }
});

apiRouter.get('/clients', async (req: Request, res: Response) => {
  try {
    const rawSearch = typeof req.query.search === 'string' ? req.query.search : '';
    const rawStatus = typeof req.query.status === 'string' ? req.query.status : 'All';
    const rawCategory = typeof req.query.category === 'string' ? req.query.category : 'All';
    const rawSort = typeof req.query.sort === 'string' ? req.query.sort : 'created_at';
    const rawOrder = typeof req.query.order === 'string' ? req.query.order : 'desc';
    const rawPage = Number.parseInt(String(req.query.page ?? '1'), 10);
    const rawLimit = Number.parseInt(String(req.query.limit ?? '10'), 10);

    const status =
      rawStatus === 'All' || (CLIENT_STATUSES as readonly string[]).includes(rawStatus)
        ? (rawStatus as ClientStatus | 'All')
        : 'All';

    const category =
      rawCategory === 'All' || (CLIENT_CATEGORIES as readonly string[]).includes(rawCategory)
        ? (rawCategory as ClientCategory | 'All')
        : 'All';

    const sort = ALLOWED_SORT_FIELDS.includes(rawSort as SortField)
      ? (rawSort as SortField)
      : 'created_at';

    const order: SortOrder = rawOrder === 'asc' ? 'asc' : 'desc';
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;

    const result = await listClients({
      search: rawSearch,
      status,
      category,
      sort,
      order,
      page,
      limit,
    });

    res.json(result);
  } catch (err) {
    console.error('GET /api/clients error:', err);
    res.status(500).json({ error: 'Unable to retrieve client directory' });
  }
});

apiRouter.get('/clients/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid client identifier format' });
    return;
  }

  try {
    const client = await getClientById(id);
    res.json({ data: client });
  } catch (err) {
    if (err instanceof ClientNotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    console.error('GET /api/clients/:id error:', err);
    res.status(500).json({ error: 'Unable to retrieve client details' });
  }
});

apiRouter.post('/clients', async (req: Request, res: Response) => {
  const parsed = clientPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed. Please review the highlighted fields.',
      errors: extractFieldErrors(parsed.error.issues),
    });
    return;
  }

  try {
    const created = await createClientRecord(parsed.data);
    res.status(201).json({
      message: 'Client created successfully',
      data: created,
    });
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      res.status(409).json({
        error: err.message,
        errors: { email: err.message },
      });
      return;
    }
    console.error('POST /api/clients error:', err);
    res.status(500).json({ error: 'Unable to create client record' });
  }
});

apiRouter.put('/clients/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid client identifier format' });
    return;
  }

  const parsed = clientPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed. Please review the highlighted fields.',
      errors: extractFieldErrors(parsed.error.issues),
    });
    return;
  }

  try {
    const updated = await updateClientRecord(id, parsed.data);
    res.json({
      message: 'Client updated successfully',
      data: updated,
    });
  } catch (err) {
    if (err instanceof ClientNotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    if (err instanceof DuplicateEmailError) {
      res.status(409).json({
        error: err.message,
        errors: { email: err.message },
      });
      return;
    }
    console.error('PUT /api/clients/:id error:', err);
    res.status(500).json({ error: 'Unable to update client record' });
  }
});

apiRouter.delete('/clients/:id', async (req: Request, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid client identifier format' });
    return;
  }

  try {
    await deleteClientRecord(id);
    res.json({ message: 'Client deleted permanently' });
  } catch (err) {
    if (err instanceof ClientNotFoundError) {
      res.status(404).json({ error: err.message });
      return;
    }
    console.error('DELETE /api/clients/:id error:', err);
    res.status(500).json({ error: 'Unable to delete client record' });
  }
});

apiRouter.post('/demo/reset', async (_req: Request, res: Response) => {
  try {
    await resetDemoSeedData();
    res.json({ message: 'Demo directory reset to initial 18 sample records' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reset demo data';
    res.status(400).json({ error: message });
  }
});

apiRouter.get('/presentation', (_req: Request, res: Response) => {
  const pptPath = path.resolve(process.cwd(), 'docs', 'ClientHub_Presentation.pptx');
  if (!fs.existsSync(pptPath)) {
    res.status(404).json({ error: 'Presentation file not found' });
    return;
  }
  res.download(pptPath, 'ClientHub_Presentation.pptx');
});
