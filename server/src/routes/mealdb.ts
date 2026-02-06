import { Router, Request, Response } from 'express';
import fetch from 'node-fetch';

const router = Router();

const MEALDB_API_BASE =
  process.env.MEALDB_API_BASE || 'https://www.themealdb.com/api/json/v1';
const MEALDB_API_KEY = process.env.MEALDB_API_KEY || '1';

type MealDBResponse = Record<string, unknown>;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const CATEGORIES_TTL_MS = 60 * 60 * 1000;
let categoriesCache: CacheEntry<MealDBResponse> | null = null;

async function fetchFromMealDB(
  endpoint: string,
  searchParams?: URLSearchParams
): Promise<MealDBResponse> {
  const qs = searchParams ? `?${searchParams.toString()}` : '';
  const url = `${MEALDB_API_BASE}/${MEALDB_API_KEY}/${endpoint}${qs}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Upstream MealDB error: ${response.statusText}`);
  }

  const json = (await response.json()) as MealDBResponse;
  return json;
}

router.get('/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  if (!query.trim()) {
    return res.status(400).json({ error: 'Missing query parameter "q"' });
  }

  try {
    const params = new URLSearchParams({ s: query });
    const data = await fetchFromMealDB('search.php', params);

    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (err) {
    console.error('Error in /api/search:', err);
    res.status(502).json({ error: 'Failed to fetch search results' });
  }
});

router.get('/meal/:id', async (req: Request, res: Response) => {
  const id = req.params.id;
  if (!id) {
    return res.status(400).json({ error: 'Missing meal id' });
  }

  try {
    const params = new URLSearchParams({ i: id });
    const data = await fetchFromMealDB('lookup.php', params);

    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (err) {
    console.error('Error in /api/meal/:id:', err);
    res.status(502).json({ error: 'Failed to fetch meal details' });
  }
});

router.get('/categories', async (_req: Request, res: Response) => {
  const now = Date.now();

  if (categoriesCache && categoriesCache.expiresAt > now) {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.json(categoriesCache.data);
  }

  try {
    const data = await fetchFromMealDB('categories.php');

    categoriesCache = {
      data,
      expiresAt: now + CATEGORIES_TTL_MS
    };

    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(data);
  } catch (err) {
    console.error('Error in /api/categories:', err);
    res.status(502).json({ error: 'Failed to fetch categories' });
  }
});

router.get('/filter', async (req: Request, res: Response) => {
  const category = (req.query.c as string) || '';
  if (!category.trim()) {
    return res.status(400).json({ error: 'Missing category parameter "c"' });
  }

  try {
    const params = new URLSearchParams({ c: category });
    const data = await fetchFromMealDB('filter.php', params);

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json(data);
  } catch (err) {
    console.error('Error in /api/filter:', err);
    res.status(502).json({ error: 'Failed to fetch meals for category' });
  }
});

router.get('/random', async (_req: Request, res: Response) => {
  try {
    const data = await fetchFromMealDB('random.php');

    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (err) {
    console.error('Error in /api/random:', err);
    res.status(502).json({ error: 'Failed to fetch random meal' });
  }
});

export default router;

