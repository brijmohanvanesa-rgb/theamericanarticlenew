import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type ActivePage } from './components/Header';
import { HomeFeed } from './components/HomeFeed';
import { MagazineToolbar } from './components/MagazineToolbar';
import { SEED_POSTS } from './data/seedPosts';
import type {
  GalleryItem,
  GuestPost,
  GuestPostInput,
  SortOption,
  UnitSystem,
} from './types/editorial';
import { filterAndSortPosts } from './utils/editorial';
import { hasValidAdSensePublisher } from './utils/adsense';
import { applyDocumentSeo, buildPageSeoMeta } from './utils/seo';

const ArticleReader = lazy(() =>
  import('./components/ArticleReader').then((m) => ({ default: m.ArticleReader }))
);
const GalleriesView = lazy(() =>
  import('./components/GalleriesView').then((m) => ({ default: m.GalleriesView }))
);
const SpecComparatorView = lazy(() =>
  import('./components/SpecComparatorView').then((m) => ({ default: m.SpecComparatorView }))
);
const InfoViews = lazy(() =>
  import('./components/InfoViews').then((m) => ({ default: m.InfoViews }))
);
const PhotoLightbox = lazy(() =>
  import('./components/PhotoLightbox').then((m) => ({ default: m.PhotoLightbox }))
);
const GuestPostModal = lazy(() =>
  import('./components/GuestPostModal').then((m) => ({ default: m.GuestPostModal }))
);

interface LightboxState {
  items: GalleryItem[];
  index: number;
  title: string;
}

function getInitialRouteState(initialPosts: GuestPost[]) {
  if (typeof window === 'undefined') {
    return {
      page: 'magazine' as ActivePage,
      postId: null as string | null,
      category: 'All',
    };
  }
  const params = new URLSearchParams(window.location.search);
  const articleSlug = params.get('article');
  const viewParam = params.get('view') as ActivePage | null;
  const catParam = params.get('category');

  const matchedPost = articleSlug
    ? initialPosts.find((p) => p.slug === articleSlug || p.id === articleSlug) ?? null
    : null;

  const validViews: ActivePage[] = ['magazine', 'galleries', 'specs', 'policy', 'contact'];
  const page: ActivePage =
    viewParam && validViews.includes(viewParam) ? viewParam : 'magazine';

  return {
    page,
    postId: matchedPost ? matchedPost.id : null,
    category: catParam || 'All',
  };
}

export default function App() {
  const [posts, setPosts] = useState<GuestPost[]>(SEED_POSTS);
  const initialRoute = useMemo(() => getInitialRouteState(SEED_POSTS), []);
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialRoute.postId);
  const [comparePrimaryId, setComparePrimaryId] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialRoute.category);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('vallo-dark-mode') === '1';
  });

  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('vallo-dark-mode', '1');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('vallo-dark-mode', '0');
    }
  }, [isDark]);

  // Inject Google AdSense verification script in <head> when publisher ID is provided,
  // allowing AdSense approval checks while visual ad slots remain hidden until activated.
  useEffect(() => {
    const clientId =
      (import.meta.env.VITE_ADSENSE_CLIENT as string | undefined)?.trim() || '';
    if (!hasValidAdSensePublisher(clientId)) return;
    if (document.querySelector(`script[data-adsense-client="${clientId}"]`)) return;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
      clientId
    )}`;
    script.setAttribute('data-adsense-client', clientId);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadPosts() {
      try {
        const res = await fetch('/api/posts');
        if (!res.ok) {
          throw new Error('Failed to load latest industry reports.');
        }
        const data = (await res.json()) as { posts?: GuestPost[] };
        if (!cancelled && Array.isArray(data.posts) && data.posts.length > 0) {
          setPosts(data.posts);
          const slugParam = new URLSearchParams(window.location.search).get('article');
          if (slugParam) {
            const matched = data.posts.find(
              (p) => p.slug === slugParam || p.id === slugParam
            );
            if (matched) {
              setSelectedPostId(matched.id);
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to sync remote briefings.'
          );
        }
      }
    }
    loadPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPosts = useMemo(
    () =>
      filterAndSortPosts(posts, {
        category: selectedCategory,
        query: searchQuery,
        sort: sortBy,
      }),
    [posts, selectedCategory, searchQuery, sortBy]
  );

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  // Keep canonical URL query params, document title, OG tags & JSON-LD synced
  useEffect(() => {
    const baseUrl = window.location.origin;
    const seoMeta = buildPageSeoMeta({
      activePage,
      selectedPost,
      selectedCategory,
      baseUrl,
      posts,
    });
    applyDocumentSeo(seoMeta);

    const nextParams = new URLSearchParams();
    if (selectedPost) {
      nextParams.set('article', selectedPost.slug);
    } else if (activePage !== 'magazine') {
      nextParams.set('view', activePage);
    } else if (selectedCategory !== 'All') {
      nextParams.set('category', selectedCategory);
    }
    const nextSearch = nextParams.toString();
    const targetPath = nextSearch ? `${window.location.pathname}?${nextSearch}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  }, [activePage, selectedPost, selectedCategory, posts]);

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    setSelectedPostId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPost = (post: GuestPost) => {
    setSelectedPostId(post.id);
    setActivePage('magazine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishGuestPost = async (input: GuestPostInput) => {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData.error || 'Could not publish guest post.');
    }

    const data = (await res.json()) as { post: GuestPost };
    setPosts((prev) => [data.post, ...prev]);
    setIsSubmitOpen(false);
    setSelectedCategory('All');
    setSearchQuery('');
    setSelectedPostId(data.post.id);
    setActivePage('magazine');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComment = async (
    postId: string,
    payload: { author: string; role: string; body: string }
  ) => {
    const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error('Could not save comment.');
    }
    const data = (await res.json()) as { post: GuestPost };
    setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('latest');
    setVisibleCount(6);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#111210] text-[#141414] dark:text-[#F3F3EF] transition-colors">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenSubmit={() => setIsSubmitOpen(true)}
      />

      {activePage === 'magazine' && !selectedPost && (
        <MagazineToolbar
          selectedCategory={selectedCategory}
          onSelectCategory={(category) => {
            setSelectedCategory(category);
            setVisibleCount(6);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          unitSystem={unitSystem}
          onToggleUnitSystem={() =>
            setUnitSystem((prev) => (prev === 'metric' ? 'imperial' : 'metric'))
          }
          isDark={isDark}
          onToggleDark={() => setIsDark((prev) => !prev)}
        />
      )}

      {loadError && (
        <div
          role="status"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 text-xs text-amber-700 dark:text-amber-300"
        >
          Showing cached editorial issue ({loadError})
        </div>
      )}

      <main id="primary" className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-stone-500 dark:text-stone-400">
              Loading editorial view...
            </div>
          }
        >
          {selectedPost ? (
            <ArticleReader
              post={selectedPost}
              unitSystem={unitSystem}
              onToggleUnitSystem={() =>
                setUnitSystem((prev) => (prev === 'metric' ? 'imperial' : 'metric'))
              }
              onBack={() => setSelectedPostId(null)}
              onOpenLightbox={(items, index, title) =>
                setLightbox({ items, index, title })
              }
              onComparePost={(postId) => {
                setComparePrimaryId(postId);
                setSelectedPostId(null);
                setActivePage('specs');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSubmitComment={handleSubmitComment}
            />
          ) : activePage === 'galleries' ? (
            <GalleriesView
              posts={posts}
              onOpenLightbox={(items, index, title) =>
                setLightbox({ items, index, title })
              }
              onSelectPost={handleSelectPost}
            />
          ) : activePage === 'specs' ? (
            <SpecComparatorView
              posts={posts}
              initialPrimaryId={comparePrimaryId}
              unitSystem={unitSystem}
              onToggleUnitSystem={() =>
                setUnitSystem((prev) => (prev === 'metric' ? 'imperial' : 'metric'))
              }
              onSelectPost={handleSelectPost}
            />
          ) : activePage === 'policy' || activePage === 'contact' ? (
            <InfoViews
              mode={activePage}
              onOpenSubmit={() => setIsSubmitOpen(true)}
            />
          ) : (
            <HomeFeed
              allPosts={posts}
              filteredPosts={filteredPosts}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              visibleCount={visibleCount}
              unitSystem={unitSystem}
              onLoadMore={() => setVisibleCount((prev) => prev + 3)}
              onSelectPost={handleSelectPost}
              onOpenLightbox={(items, index, title) =>
                setLightbox({ items, index, title })
              }
              onResetFilters={handleResetFilters}
              onOpenGalleries={() => handleNavigate('galleries')}
            />
          )}
        </Suspense>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenSubmit={() => setIsSubmitOpen(true)}
      />

      {lightbox && (
        <Suspense fallback={null}>
          <PhotoLightbox
            items={lightbox.items}
            initialIndex={lightbox.index}
            articleTitle={lightbox.title}
            onClose={() => setLightbox(null)}
          />
        </Suspense>
      )}

      {isSubmitOpen && (
        <Suspense fallback={null}>
          <GuestPostModal
            onClose={() => setIsSubmitOpen(false)}
            onPublish={handlePublishGuestPost}
          />
        </Suspense>
      )}
    </div>
  );
}
