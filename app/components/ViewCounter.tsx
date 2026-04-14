'use client'

/**
 * ViewCounter — invisible component that increments view count on mount.
 *
 * Run in Supabase SQL editor before using:
 *
 * alter table articles add column if not exists view_count integer default 0;
 *
 * create or replace function increment_view_count(article_id uuid)
 * returns void language sql security definer as $$
 *   update articles set view_count = view_count + 1 where id = article_id;
 * $$;
 */

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ViewCounter({ articleId }: { articleId: string }) {
  useEffect(() => {
    const supabase = createClient()
    supabase.rpc('increment_view_count', { article_id: articleId }).then(() => {
      // silent — ignore errors
    })
  }, [articleId])

  return null
}
