export default function Head() {
  // Hint the browser about upcoming heavy assets
  const preloadUrls = [
    '/images/tapone/gf2.webp',
    '/images/tapone/gf3.webp',
    '/images/tapone/power/sl-t1jinwoo.webp',
    '/images/tapone/shadows/sl-t1igris.webp',
  ];
  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {preloadUrls.map((u) => (
        <link key={u} rel="preload" as="image" href={u} />
      ))}
    </>
  );
}
