import { useQuery } from '@tanstack/react-query';

export interface Meal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strYoutube: string | null;
  strTags: string | null;
  [key: string]: unknown;
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

interface MealsResponse {
  meals: Meal[] | null;
}

interface CategoriesResponse {
  categories: Category[];
}

const API_BASE = '/api';

async function apiGet<T>(path: string, params?: URLSearchParams): Promise<T> {
  const url = `${API_BASE}${path}${params ? `?${params.toString()}` : ''}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`API error: ${res.statusText}`);
  }

  return (await res.json()) as T;
}

export function useSearchMeals(query: string) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: () =>
      apiGet<MealsResponse>('/search', new URLSearchParams({ q: query })),
    enabled: query.trim().length > 0
  });
}

export function useMeal(id: string | undefined) {
  return useQuery({
    queryKey: ['meal', id],
    queryFn: () => apiGet<MealsResponse>(`/meal/${id}`),
    enabled: Boolean(id)
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => apiGet<CategoriesResponse>('/categories')
  });
}

export function useMealsByCategory(category: string | null) {
  return useQuery({
    queryKey: ['filter-category', category],
    queryFn: () =>
      apiGet<MealsResponse>(
        '/filter',
        new URLSearchParams({ c: category || '' })
      ),
    enabled: Boolean(category)
  });
}

export function useRandomMeal(enabled: boolean) {
  return useQuery({
    queryKey: ['random-meal'],
    queryFn: () => apiGet<MealsResponse>('/random'),
    enabled
  });
}

