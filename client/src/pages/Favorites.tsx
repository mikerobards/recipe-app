import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FavoriteMeal,
  getAllFavorites,
  removeFavorite
} from '../features/favorites/db';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { toast } from 'sonner';

type SortKey = 'name' | 'area' | 'category';

export const Favorites: React.FC = () => {
  const [favorites, setFavorites] = useState<FavoriteMeal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortKey>('name');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await getAllFavorites();
        if (!cancelled) {
          setFavorites(all);
        }
      } catch (error) {
        console.error('Failed to load favorites from IndexedDB', error);
        toast.error('Failed to load favorites');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sortedFavorites = useMemo(() => {
    const list = [...favorites];
    list.sort((a, b) => {
      const aVal =
        (sortBy === 'name'
          ? a.strMeal
          : sortBy === 'area'
          ? (a.strArea || '')
          : (a.strCategory || '')
        ) || '';
      const bVal =
        (sortBy === 'name'
          ? b.strMeal
          : sortBy === 'area'
          ? (b.strArea || '')
          : (b.strCategory || '')
        ) || '';
      return aVal.localeCompare(bVal);
    });
    return list;
  }, [favorites, sortBy]);

  const handleRemove = async (idMeal: string) => {
    try {
      await removeFavorite(idMeal);
      setFavorites((prev) => prev.filter((f) => f.idMeal !== idMeal));
      toast.success('Removed from favorites');
    } catch (error) {
      console.error('Failed to remove favorite', error);
      toast.error('Could not update favorite');
    }
  };

  return (
    <section
      className="space-y-6 pb-10"
      aria-label="Your favorite recipes (offline ready)"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Favorites
          </h1>
          <p className="text-sm text-slate-400">
            Favorites are stored on this device and available offline.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <label className="text-slate-400" htmlFor="sort-select">
            Sort by
          </label>
          <select
            id="sort-select"
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-50"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="name">Name</option>
            <option value="area">Area</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-36 w-full rounded-none" />
              <CardHeader>
                <Skeleton className="mb-2 h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && favorites.length === 0 && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          <p>You don&apos;t have any favorites yet.</p>
          <p className="mt-1">
            Browse recipes on the Home page and tap the heart icon to save them
            here for offline access.
          </p>
        </div>
      )}

      {!isLoading && favorites.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedFavorites.map((meal) => (
            <Card key={meal.idMeal} className="flex flex-col overflow-hidden">
              {meal.strMealThumb && (
                <Link
                  to={`/meal/${meal.idMeal}`}
                  className="block overflow-hidden"
                >
                  <img
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    className="h-36 w-full object-cover transition duration-300 hover:scale-[1.03]"
                    loading="lazy"
                  />
                </Link>
              )}
              <CardHeader>
                <CardTitle className="line-clamp-2 text-sm font-semibold">
                  <Link to={`/meal/${meal.idMeal}`} className="hover:underline">
                    {meal.strMeal}
                  </Link>
                </CardTitle>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                  {meal.strCategory && (
                    <Badge variant="muted">{meal.strCategory}</Badge>
                  )}
                  {meal.strArea && (
                    <Badge variant="outline">{meal.strArea}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="mt-auto flex items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleRemove(meal.idMeal)}
                >
                  Remove
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/meal/${meal.idMeal}`}>View</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
};

