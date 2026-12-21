import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "۴۰۴ — لارا",
  robots: { index: false },
};

/**
 * Rendered for URLs that match no route. It cannot rely on the locale layout,
 * so it ships its own html/body and inline styles from the same warm palette.
 */
export default function GlobalNotFound() {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          display: "grid",
          placeItems: "center",
          background: "#151412",
          color: "#f0ece4",
          fontFamily:
            "Vazirmatn, 'Segoe UI', Tahoma, system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 460, textAlign: "center" }}>
          <p style={{ fontSize: 13, color: "#9b9387", margin: 0 }}>
            خطای ۴۰۴
          </p>
          <h1 style={{ fontSize: 30, fontWeight: 600, margin: "12px 0 0", lineHeight: 1.4 }}>
            این صفحه پیدا نشد.
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.9, color: "#b6aea1", marginTop: 12 }}>
            شاید نشانی را اشتباه وارد کرده‌اید یا محصول از فروشگاه حذف شده باشد.
            <br />
            This page could not be found.
          </p>
          <div
            style={{
              marginTop: 28,
              display: "flex",
              gap: 12,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <a
              href="/fa"
              style={{
                background: "#f0ece4",
                color: "#17140f",
                padding: "12px 20px",
                borderRadius: 10,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              بازگشت به فروشگاه
            </a>
            <a
              href="/fa/collections/all"
              style={{
                border: "1px solid rgba(240,236,228,0.16)",
                color: "#f0ece4",
                padding: "12px 20px",
                borderRadius: 10,
                fontSize: 14,
                textDecoration: "none",
              }}
            >
              همهٔ محصولات
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
