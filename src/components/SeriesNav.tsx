import Link from "next/link";
import type { SeriesInfo } from "@/lib/series";

function SeriesList({ series }: { series: SeriesInfo }) {
  return (
    <ol className="series-list">
      {series.entries.map((entry, i) => (
        <li key={entry.slug} className={i === series.index ? "is-current" : undefined}>
          {i === series.index ? (
            <span aria-current="page">{entry.shortTitle}</span>
          ) : (
            <Link href={`/posts/${entry.slug}`}>{entry.shortTitle}</Link>
          )}
        </li>
      ))}
    </ol>
  );
}

// Shown under the post description: where this post sits in its series.
export function SeriesBoxTop({ series }: { series: SeriesInfo }) {
  return (
    <details className="series-box series-box-top">
      <summary>
        <span className="series-label">연재</span>
        <strong>{series.name}</strong>
        <span className="series-count">
          {series.entries.length}편 중 {series.index + 1}번째 글 · 목차 보기
        </span>
      </summary>
      <SeriesList series={series} />
    </details>
  );
}

// Shown after the post body: continue to the next part of the series.
export function SeriesBoxBottom({ series }: { series: SeriesInfo }) {
  return (
    <section className="series-box series-box-bottom" aria-label={`${series.name} 연재 목차`}>
      <p className="series-box-heading">
        <span className="series-label">연재</span>
        <strong>{series.name}</strong>
        <span className="series-count">
          {series.entries.length}편 중 {series.index + 1}번째 글
        </span>
      </p>
      <nav className="series-prev-next" aria-label="연재 이전·다음 글">
        {series.prev ? (
          <Link href={`/posts/${series.prev.slug}`} className="series-prev">
            <span>← 이전 편</span>
            <strong>{series.prev.shortTitle}</strong>
          </Link>
        ) : (
          <span />
        )}
        {series.next ? (
          <Link href={`/posts/${series.next.slug}`} className="series-next">
            <span>다음 편 →</span>
            <strong>{series.next.shortTitle}</strong>
          </Link>
        ) : (
          <span className="series-end">연재의 마지막 글입니다.</span>
        )}
      </nav>
      <details className="series-all">
        <summary>전체 목차</summary>
        <SeriesList series={series} />
      </details>
    </section>
  );
}
