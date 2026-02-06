import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMeal } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Button } from '../components/ui/button';
import { FavoriteToggleButton } from './components/FavoriteToggleButton';

export const Details: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useMeal(id);

  const meal = data?.meals?.[0];

  const ingredients = useMemo(() => {
    if (!meal) return [];
    const list: { ingredient: string; measure: string }[] = [];
    for (let i = 1; i <= 20; i += 1) {
      const ingredient = (meal[`strIngredient${i}`] as string) || '';
      const measure = (meal[`strMeasure${i}`] as string) || '';
      if (ingredient.trim()) {
        list.push({
          ingredient: ingredient.trim(),
          measure: measure.trim()
        });
      }
    }
    return list;
  }, [meal]);

  if (isLoading) {
    return (
      <section
        className="space-y-6"
        aria-label="Loading recipe details skeleton"
      >
        <Skeleton className="h-64 w-full rounded-xl" />
        <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      </section>
    );
  }

  if (isError || !meal) {
    return (
      <section className="space-y-4" aria-label="Recipe not found">
        <h1 className="text-xl font-semibold">Recipe not found</h1>
        <p className="text-sm text-slate-400">
          We couldn&apos;t load this recipe. It may have been removed, or you
          might be offline.
        </p>
        <Button asChild variant="secondary">
          <Link to="/">Back to recipes</Link>
        </Button>
      </section>
    );
  }

  const tags = (meal.strTags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <section
      aria-label={`Details for ${meal.strMeal}`}
      className="space-y-6 pb-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {meal.strMeal}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            {meal.strCategory && (
              <Badge variant="muted">{meal.strCategory}</Badge>
            )}
            {meal.strArea && <Badge variant="outline">{meal.strArea}</Badge>}
            {tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <FavoriteToggleButton meal={meal} />
          <Button asChild variant="outline" size="sm">
            <Link to="/">Back</Link>
          </Button>
        </div>
      </div>

      {meal.strMealThumb && (
        <div className="overflow-hidden rounded-xl border border-slate-800">
          <img
            src={meal.strMealThumb}
            alt={meal.strMeal}
            className="max-h-[380px] w-full object-cover"
          />
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-invert max-w-none text-sm leading-relaxed">
              {meal.strInstructions
                ?.split('\n')
                .filter((line) => line.trim())
                .map((line, idx) => (
                  <p key={idx}>{line.trim()}</p>
                ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Ingredients</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm">
                {ingredients.map((row) => (
                  <li key={row.ingredient} className="flex gap-2">
                    <span className="min-w-[5rem] text-slate-300">
                      {row.ingredient}
                    </span>
                    <span className="text-slate-400">{row.measure}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {meal.strYoutube && (
            <Card>
              <CardHeader>
                <CardTitle>Video</CardTitle>
              </CardHeader>
              <CardContent>
                <Button asChild variant="secondary" size="sm">
                  <a
                    href={meal.strYoutube}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open YouTube tutorial in a new tab"
                  >
                    Watch on YouTube
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </section>
  );
};

