import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Meal } from '../../lib/api';
import {
  FavoriteMeal,
  getFavorite,
  removeFavorite,
  saveFavorite
} from '../../features/favorites/db';
import { Button, type ButtonProps } from '../../components/ui/button';
import { toast } from 'sonner';

interface Props {
  meal: Meal;
  size?: ButtonProps['size'];
}

export const FavoriteToggleButton: React.FC<Props> = ({ meal, size }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const existing = await getFavorite(meal.idMeal);
        if (!cancelled) setIsFavorite(Boolean(existing));
      } catch (error) {
        console.error('Failed to check favorite status', error);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [meal.idMeal]);

  const toggle = async () => {
    const payload: FavoriteMeal = {
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strCategory: (meal.strCategory || null) as string | null,
      strArea: (meal.strArea || null) as string | null,
      strMealThumb: (meal.strMealThumb || null) as string | null,
      strTags: (meal.strTags || null) as string | null
    };

    try {
      if (isFavorite) {
        await removeFavorite(meal.idMeal);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await saveFavorite(payload);
        setIsFavorite(true);
        toast.success('Saved to favorites (offline)');
      }
    } catch (error) {
      console.error('Failed to toggle favorite', error);
      toast.error('Could not update favorites');
    }
  };

  return (
    <Button
      type="button"
      size={size ?? 'sm'}
      variant={isFavorite ? 'secondary' : 'outline'}
      onClick={toggle}
      disabled={checking}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart
        className={`mr-1 h-4 w-4 ${
          isFavorite ? 'fill-red-500 text-red-400' : ''
        }`}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">
        {isFavorite ? 'Favorited' : 'Favorite'}
      </span>
    </Button>
  );
};

