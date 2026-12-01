export function Footer() {
  return (
    <footer className="border-t border-border bg-paper-soft">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-ink-soft sm:px-6 lg:px-8 font-brush text-center">
        <p>&copy; {new Date().getFullYear()} Hotspots Beauty.</p>
      </div>
    </footer>
  );
}
