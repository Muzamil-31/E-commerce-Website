function SEO({
  title,
  description = "Discover electronics, fashion, beauty and lifestyle products at ShopNest.",
  image,
  noIndex = false,
}) {
  const pageTitle = title
    ? `${title} | ShopNest`
    : "ShopNest | Online Shopping";

  return (
    <>
      <title>{pageTitle}</title>

      <meta name="description" content={description} />

      <meta
        name="robots"
        content={noIndex ? "noindex, nofollow" : "index, follow"}
      />

      {/* Open Graph */}
      <meta property="og:title" content={pageTitle} />

      <meta property="og:description" content={description} />

      <meta property="og:type" content="website" />

      <meta property="og:site_name" content="ShopNest" />

      {image && <meta property="og:image" content={image} />}

      {/* Twitter metadata */}
      <meta
        name="twitter:card"
        content={image ? "summary_large_image" : "summary"}
      />

      <meta name="twitter:title" content={pageTitle} />

      <meta name="twitter:description" content={description} />

      {image && <meta name="twitter:image" content={image} />}
    </>
  );
}

export default SEO;
