import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PublicPage from '@/components/renderer/PublicPage';

export default function DynamicPage({ params }: { params: { slug: string[] } }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <PublicPage />
      </main>
      <Footer />
    </div>
  );
}
