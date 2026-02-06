import * as React from 'react';
import { cn } from '../../styles/utils';

export interface SkeletonProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'animate-pulse rounded-md bg-slate-800/80',
      'before:block before:h-full before:w-full before:rounded-md before:bg-gradient-to-r before:from-slate-800 before:via-slate-700/80 before:to-slate-800',
      className
    )}
    {...props}
  />
);

