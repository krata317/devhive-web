import { Link, useLocation } from 'react-router-dom';
import { sectionOf, TAB_PATHS } from '@/lib/sections';
import type { ContentTabSlug } from '@/lib/api/types';
import { cn } from '@/lib/cn';

interface SectionNavProps {
  tab: ContentTabSlug;
  sections: readonly string[];
}

export function SectionNav({ tab, sections }: SectionNavProps) {
  const { pathname } = useLocation();
  const basePath = TAB_PATHS[tab];

  return (
    <nav
      aria-label="Sections"
      className="fade-right -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 pr-8 no-scrollbar"
    >
      <Link to={basePath} className={cn('chip shrink-0')} data-active={pathname === basePath}>
        All
      </Link>
      {sections.map((section) => (
        <Link
          key={section}
          to={`${basePath}/${section}`}
          className="chip shrink-0"
          data-active={pathname === `${basePath}/${section}`}
        >
          {sectionOf(tab, section)?.label ?? section}
        </Link>
      ))}
    </nav>
  );
}
