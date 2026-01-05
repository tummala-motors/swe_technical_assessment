export const dynamic = "force-dynamic";

type ApiCar = {
  VIN: string;
  Make: string;
  Model: string;
  Description: string;
  PhotoURLs: string[] | string | null;
};

function normalizePhotos(v: ApiCar["PhotoURLs"]): string[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  return String(v)
    .split(/\r?\n|,/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default async function CarDetailPage(
  props: { params: Promise<{ VIN: string }> }  
) {
  const { VIN } = await props.params;           
  const vin = decodeURIComponent(VIN);


  const res = await fetch(`http://localhost:3000/api/cars/${encodeURIComponent(vin)}`, {
    cache: "no-store",
  });

  const json = await res.json();

  if (!res.ok) {
    return (
      <div style={{ padding: 24, fontFamily: "system-ui" }}>
        <a href="/dashboard" style={{ fontWeight: 700, textDecoration: "none" }}>← Back</a>
        <pre style={{ marginTop: 12 }}>{json?.error ?? "Failed to load"}</pre>
      </div>
    );
  }

  const car = json as ApiCar;
  const photos = normalizePhotos(car.PhotoURLs);
  console.log(photos[0]);
  return (
    <div style={pageStyle}>
      <a href="/dashboard" style={{ textDecoration: "none", fontWeight: 700 }}>← Back</a>

      <header style={{ marginTop: 14, marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 30 }}>
          {car.Make} {car.Model}
        </h1>
        <p style={{ margin: "8px 0 0", opacity: 0.8 }}>
          VIN: <span style={monoStyle}>{car.VIN}</span>
        </p>
      </header>

      <section style={cardStyle}>
        <div style={cardHeaderStyle}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Description</h2>
        </div>
        <div style={{ padding: 14, lineHeight: 1.6 }}>
          {car.Description}
        </div>
      </section>

      <section style={cardStyle}>
        <div style={cardHeaderStyle}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Photos</h2>
        </div>

        <div style={{ padding: 14 }}>
          {photos.length === 0 ? (
            <p style={{ margin: 0, opacity: 0.75 }}>No photos available.</p>
          ) : (
            <div style={galleryStyle}>
              {photos.map((url, idx) => (
                <div key={url + idx} style={imgCardStyle}>
                  <img
                    src={url}
                    alt={`car photo ${idx + 1}`}
                    style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  maxWidth: 1100,
  margin: "0 auto",
  padding: 24,
  fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
};

const cardStyle: React.CSSProperties = {
  border: "1px solid rgba(0,0,0,0.12)",
  borderRadius: 16,
  overflow: "hidden",
  boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
  marginBottom: 18,
};

const cardHeaderStyle: React.CSSProperties = {
  padding: 14,
  borderBottom: "1px solid rgba(0,0,0,0.08)",
};

const monoStyle: React.CSSProperties = {
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
};

const galleryStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
  gap: 12,
};

const imgCardStyle: React.CSSProperties = {
  borderRadius: 14,
  overflow: "hidden",
  border: "1px solid rgba(0,0,0,0.12)",
  boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
};
