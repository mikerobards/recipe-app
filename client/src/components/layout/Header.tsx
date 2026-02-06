import React from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams
} from 'react-router-dom';
import { ThemeToggle } from '../theme/ThemeToggle';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

export const Header: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const query = searchParams.get('q') ?? '';

  const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const value = String(formData.get('q') ?? '').trim();
    if (value) {
      setSearchParams({ q: value });
      if (location.pathname !== '/') {
        navigate('/');
      }
    } else {
      searchParams.delete('q');
      setSearchParams(searchParams, { replace: true });
    }
  };

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold tracking-tight sm:text-base"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-sky-600 text-xs font-bold text-slate-50">
              R
            </span>
            <span>Recipes PWA</span>
          </Link>
          <nav
            className="ml-4 hidden items-center gap-2 text-sm sm:flex"
            aria-label="Primary"
          >
            <Link
              to="/"
              className="rounded-md px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-slate-50"
            >
              Home
            </Link>
            <Link
              to="/favorites"
              className="rounded-md px-2 py-1 text-slate-300 hover:bg-slate-800 hover:text-slate-50"
            >
              Favorites
            </Link>
          </nav>
        </div>

        <form
          className="flex flex-1 items-center gap-2 sm:max-w-md"
          onSubmit={onSubmit}
          role="search"
          aria-label="Search recipes by name"
        >
          <Input
            name="q"
            placeholder="Search recipes..."
            defaultValue={query}
            aria-label="Search recipes"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/favorites"
            className="inline-flex rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-slate-50 sm:hidden"
          >
            Fav
          </Link>
        </div>
      </div>
    </header>
  );
};

