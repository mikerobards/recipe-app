import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  useCategories,
  useMealsByCategory,
  useRandomMeal,
  useSearchMeals,
  Meal
} from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { FavoriteToggleButton } from './components/FavoriteToggleButton';

export const Home: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const searchQuery = searchParams.get('q') ?? '';
  const hasSearch = searchQuery.trim().length > 0;

  const { data: categoriesData, isLoading: loadingCategories } =
    useCategories();
  const {
    data: searchData,
    isLoading: loadingSearch,
    isError: errorSearch
  } = useSearchMeals(searchQuery);
  const {
    data: categoryData,
    isLoading: loadingCategoryMeals,
    isError: errorCategoryMeals
  } = useMealsByCategory(activeCategory);

  const {
    data: randomData,
    isLoading: loadingRandom,
    refetch: refetchRandom
  } = useRandomMeal(!hasSearch && !activeCategory);

  const mealsFromSearch = searchData?.meals ?? [];
  const mealsFromCategory = categoryData?.meals ?? [];
  const randomMeal = randomData?.meals?.[0];

  const isLoadingMeals = hasSearch
    ? loadingSearch
    : activeCategory
    ? loadingCategoryMeals
    : loadingRandom;

  const meals: Meal[] = hasSearch
    ? (mealsFromSearch as Meal[])
    : activeCategory
    ? (mealsFromCategory as Meal[])
    : randomMeal
    ? [randomMeal as Meal]
    : [];

  const showEmptyState =
    !isLoadingMeals &&
    (!meals || meals.length === 0) &&
    (hasSearch || activeCategory);

  return (
    <section className="space-y-8" aria-label="Browse recipes">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Discover recipes
        </h1>
        <p className="max-w-2xl text-sm text-slate-400">
          Search by name or browse by category. Tap a recipe card to see full
          details and save it to your offline favorites.
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-slate-300">Categories</h2>
        <div className="flex flex-wrap gap-2">
          {loadingCategories && (
            <>
              <Skeleton className="h-7 w-20 rounded-full" />
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-7 w-16 rounded-full" />
            </>
          )}
          {categoriesData?.categories?.map((category) => (
            <button
              key={category.idCategory}
              type="button"
              onClick={() =>
                setActiveCategory((prev) =>
                  prev === category.strCategory ? null : category.strCategory
                )
              }
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                activeCategory === category.strCategory
                  ? 'border-sky-500 bg-sky-600/80 text-slate-50'
                  : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:bg-slate-800'
              }`}
              aria-pressed={activeCategory === category.strCategory}
            >
              {category.strCategory}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-slate-300">
          {hasSearch
            ? `Results for "${searchQuery}"`
            : activeCategory
            ? `Meals in ${activeCategory}`
            : 'Featured recipe'}
        </h2>
        {!hasSearch && !activeCategory && randomMeal && (
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => refetchRandom()}
          >
            Surprise me
          </Button>
        )}
      </div>

      {isLoadingMeals && (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Loading skeletons"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-40 w-full rounded-none" />
              <CardHeader>
                <Skeleton className="mb-2 h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      {!isLoadingMeals && (errorSearch || errorCategoryMeals) && (
        <div
          className="rounded-lg border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-100"
          role="alert"
        >
          Something went wrong while loading recipes. Please try again.
        </div>
      )}

      {showEmptyState && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          <p>No recipes found. Try a different search or category.</p>
        </div>
      )}

      {!isLoadingMeals && meals && meals.length > 0 && (
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Recipes"
        >
          {meals.map((meal) => (
            <RecipeCard key={meal.idMeal} meal={meal} />
          ))}
        </div>
      )}
    </section>
  );
};

const RecipeCard: React.FC<{ meal: Meal }> = ({ meal }) => {
  const area = (meal.strArea || '').trim();
  const category = (meal.strCategory || '').trim();
  const tags = (meal.strTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 2);

  return (
    <Card className="flex flex-col overflow-hidden">
      {meal.strMealThumb && (
        <Link
          to={`/meal/${meal.idMeal}`}
          className="block overflow-hidden"
          aria-label={meal.strMeal}
        >
          <img
            src={meal.strMealThumb}
            alt={meal.strMeal}
            className="h-40 w-full object-cover transition duration-300 hover:scale-[1.03]"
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
          {category && <Badge variant="muted">{category}</Badge>}
          {area && <Badge variant="outline">{area}</Badge>}
          {tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardContent className="mt-auto flex items-center justify-between gap-2 pt-2">
        <span className="text-xs text-slate-500">Tap for details</span>
        <FavoriteToggleButton meal={meal} size="icon" />
      </CardContent>
    </Card>
  );
};

