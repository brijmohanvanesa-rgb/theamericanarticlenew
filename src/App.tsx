import { useEffect, useMemo, useState } from 'react';
import { ArticleReader } from './components/ArticleReader';
import { Footer } from './components/Footer';
import { GalleriesView } from './components/GalleriesView';
import { GuestPostModal } from './components/GuestPostModal';
import { Header, type ActivePage } from './components/Header';
import { HomeFeed } from './components/HomeFeed';
import { InfoViews } from './components/InfoViews';
import { MagazineToolbar } from './components/MagazineToolbar';
import { PhotoLightbox } from './components/PhotoLightbox';
import { SpecComparatorView } from './components/SpecComparatorView';
import { SEED_POSTS } from './data/seedPosts';
import type {
  GalleryItem,
  GuestPost,
  GuestPostInput,
  SortOption,
  UnitSystem,
} from './types/editorial';
import { filterAndSortPosts } from './utils/editorial';

interface LightboxState {
  items: GalleryItem[];
  index: number;
  title: string;
}

export default function App() {
  const [posts, setPosts] = useState<GuestPost[]>(SEED_POSTS);
  const [activePage, setActivePage] = useState<ActivePage>('magazine');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [comparePrimaryId, setComparePrimaryId] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [isDark, setIsDark] = useState<boolean>(false);

  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const savedDark = window.localStorage.getItem('vallo-dark-mode');
    if (savedDark === '1') {
      setIsDark(true);
    }
  }, []);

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
      </main>

      <Footer
        onNavigate={handleNavigate}
        onOpenSubmit={() => setIsSubmitOpen(true)}
      />

      {lightbox && (
        <PhotoLightbox
          items={lightbox.items}
          initialIndex={lightbox.index}
          articleTitle={lightbox.title}
          onClose={() => setLightbox(null)}
        />
      )}

      {isSubmitOpen && (
        <GuestPostModal
          onClose={() => setIsSubmitOpen(false)}
          onPublish={handlePublishGuestPost}
        />
      )}
    </div>
  );
}
