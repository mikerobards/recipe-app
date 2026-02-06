import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../styles/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-sky-600/80 text-slate-50 hover:bg-sky-500',
        outline: 'border-slate-600 text-slate-200',
        muted: 'border-transparent bg-slate-800 text-slate-300'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant,
  ...props
}) => (
  <div className={cn(badgeVariants({ variant }), className)} {...props} />
);

