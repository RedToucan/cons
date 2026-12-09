import { Fragment } from "react";
import { posts } from "@/lib/posts";
import { getPostCoverImage } from "@/lib/getCoverImage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import MdxContent from "@/components/mdx-content";
import {
  getCategoryHref,
  getCategoryLabel,
} from "@/data/categories";
import { getGuidesForPost } from "@/lib/guides";
import { getSubcategoryLabel } from "@/lib/subcategories";
import { getSeriesForPost } from "@/lib/series";
import { SeriesBoxBottom, SeriesBoxTop } from "@/components/SeriesNav";

type Props = {
  params: Promise<{ slug: string }>;
};

type Post = (typeof posts)[number];

const postsByDate = [...posts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

function findRelatedPosts(currentPost: Post, excludeSlugs: Set<string>) {
  return posts
    .filter((post) => post.slug !== currentPost.slug && !excludeSlugs.has(post.slug))
    .map((post) => {
      const sharedTags = post.tags.filter((tag) => currentPost.tags.includes(tag)).length;
      const score =
        (post.category.toLowerCase() === currentPost.category.toLowerCase() ? 6 : 0) +
        (post.subcategory && currentPost.subcategory &&
        post.subcategory.toLowerCase() === currentPost.subcategory.toLowerCase()
          ? 4
          : 0) +
        sharedTags * 2;

      return { post, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
    })
    .slice(0, 4)
    .map(({ post }) => post);
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) {
    return {
      title: "글을 찾을 수 없습니다 | 아르고스의 노트",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://argosnotes.com").replace(/\/+$/, "");
  const coverRelative = getPostCoverImage(post);
  const imageUrl = coverRelative ? `${siteUrl}${coverRelative}` : undefined;

  const title = `${post.title} | 아르고스의 노트`;
  const description = post.description || `${post.author}의 ${post.category} 에세이.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/posts/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/posts/${post.slug}`,
      siteName: "아르고스의 노트",
      locale: "ko_KR",
      type: "article",
      publishedTime: new Date(post.date).toISOString(),
      modifiedTime: new Date(post.updated).toISOString(),
      authors: [post.author],
      images: imageUrl ? [{ url: imageUrl, alt: post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  // Format the date beautifully
  const formattedDate = new Date(post.date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const formattedUpdatedDate = new Date(post.updated).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // JSON-LD Structured Data for Google Blog/Article Recognition
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://argosnotes.com").replace(/\/+$/, "");
  const coverRelative = getPostCoverImage(post);
  const imageUrl = coverRelative ? `${siteUrl}${coverRelative}` : undefined;

  const categoryKorean = getCategoryLabel(post.category);
  const categoryHref = getCategoryHref(post.category);
  const currentPostIndex = postsByDate.findIndex((item) => item.slug === post.slug);
  const newerPost = currentPostIndex > 0 ? postsByDate[currentPostIndex - 1] : undefined;
  const olderPost =
    currentPostIndex >= 0 && currentPostIndex < postsByDate.length - 1
      ? postsByDate[currentPostIndex + 1]
      : undefined;
  const series = getSeriesForPost(post.slug);
  // Series siblings already appear in the series box, so related posts point elsewhere.
  const relatedPosts = findRelatedPosts(
    post,
    new Set(series?.entries.map((entry) => entry.slug) ?? []),
  );
  const postGuides = getGuidesForPost(post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${siteUrl}/posts/${post.slug}`,
    },
    "headline": post.title,
    "description": post.description || `${post.author}의 ${post.category} 에세이.`,
    "image": imageUrl ? [imageUrl] : undefined,
    "datePublished": new Date(post.date).toISOString(),
    "dateModified": new Date(post.updated).toISOString(),
    "author": {
      "@type": "Person",
      "name": post.author,
      "url": `${siteUrl}/about`,
    },
    "publisher": {
      "@type": "Organization",
      "name": "아르고스의 노트",
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/icon/publisher-logo.png`,
        "width": 512,
        "height": 512,
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "홈",
        "item": siteUrl,
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": categoryKorean,
        "item": `${siteUrl}${categoryHref}`,
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": post.title,
        "item": `${siteUrl}/posts/${post.slug}`,
      },
    ],
  };

  return (
    <article className="post-container">
      {/* Inject JSON-LD Schema Markup */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="post-header">
        <Link href={categoryHref} className="category-tag">
          {categoryKorean}
          {getSubcategoryLabel(post.subcategory) &&
                ` > ${getSubcategoryLabel(post.subcategory)}`}
        </Link>
        <h1 className="post-title">{post.title}</h1>
        <div className="post-meta">
          글쓴이: <span>{post.author}</span> — 발행일: {formattedDate} — 최종 수정일: {formattedUpdatedDate}
          {post.metadata?.readingTime && (
            <> • 읽는 시간: 약 {Math.round(post.metadata.readingTime)}분</>
          )}
        </div>
      </header>

      <hr className="editorial-hr" />

      {post.description && (
        <p className="excerpt text-center" style={{ maxWidth: "700px", margin: "0 auto 2.5rem auto" }}>
          {post.description}
        </p>
      )}

      {series && <SeriesBoxTop series={series} />}

      <div className="post-body">
        <MdxContent code={post.content} />
      </div>

      {series && <SeriesBoxBottom series={series} />}

      {post.tags && post.tags.length > 0 && (
        <div style={{ marginTop: "3rem", borderTop: "1px solid var(--border-color)", paddingTop: "1.5rem" }}>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: "0.5rem" }}>관련 태그:</span>
          <div className="tag-list">
            {post.tags.map(tag => (
              <Fragment key={tag}>
                <Link href={`/?tag=${tag}`} rel="nofollow" className="tag-badge">
                  #{tag}
                </Link>{' '}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      {postGuides.map(({ guide, chapters }) => (
        <aside key={guide.slug} className="post-guide-callout">
          <p>이 글이 포함된 읽기 가이드</p>
          <Link href={`/guides/${guide.slug}`}>
            <span>{guide.title}</span>
            <small>
              {chapters.map((chapter) => `${chapter.number} ${chapter.title}`).join(" · ")}
            </small>
          </Link>
        </aside>
      ))}

      {relatedPosts.length > 0 && (
        <section className="related-posts" aria-labelledby="related-posts-title">
          <div className="related-posts-heading">
            <h2 id="related-posts-title">함께 읽을 글</h2>
            <Link href={categoryHref}>{categoryKorean} 글 전체 보기 →</Link>
          </div>
          <div className="related-posts-grid">
            {relatedPosts.map((relatedPost) => (
              <article key={relatedPost.slug}>
                <span>{getCategoryLabel(relatedPost.category)}</span>
                <h3>
                  <Link href={`/posts/${relatedPost.slug}`}>{relatedPost.title}</Link>
                </h3>
                {relatedPost.description && <p>{relatedPost.description}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <nav className="post-sequence-nav" aria-label="발행 순서대로 글 보기">
        {olderPost ? (
          <Link href={`/posts/${olderPost.slug}`} className="post-sequence-older">
            <span>← 이전에 발행된 글</span>
            <strong>{olderPost.title}</strong>
          </Link>
        ) : <span />}
        {newerPost && (
          <Link href={`/posts/${newerPost.slug}`} className="post-sequence-newer">
            <span>다음에 발행된 글 →</span>
            <strong>{newerPost.title}</strong>
          </Link>
        )}
      </nav>

      <div className="post-return-links">
        <Link href="/" className="back-to-home">← 첫 화면으로</Link>
        <Link href="/archive" className="back-to-home">전체 사색 아카이브</Link>
      </div>
    </article>
  );
}
