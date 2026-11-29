import Header from "@/components/ui/Header";
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      {children}
      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Riven</span>
        <span>Tu siguiente paso empieza contigo.</span>
      </footer>
    </>
  );
}
