export default function Head() {
  // Preload the hidden category banners to avoid layout shifts when shown
  return (
    <>
  <link rel="preload" as="image" href="/assets/connections/categoria-oculta-1.webp" />
  <link rel="preload" as="image" href="/assets/connections/categoria-oculta-2.webp" />
  <link rel="preload" as="image" href="/assets/connections/categoria-oculta-3.webp" />
  <link rel="preload" as="image" href="/assets/connections/categoria-oculta-4.webp" />
    </>
  );
}
