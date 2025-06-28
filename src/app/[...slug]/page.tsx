import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Workspace from '@/components/workspace/Workspace';

export default function DynamicPage({ params }: { params: { slug: string[] } }) {
  const path = params.slug.join('/');

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <div className="text-center py-2 bg-muted text-muted-foreground">
          <p className="text-sm">Estás en la página: <strong>/{path}</strong></p>
        </div>
        <Workspace />
      </main>
      <Footer />
    </div>
  );
}
