import { createFileRoute } from "@tanstack/react-router";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CalC — Advanced Calculator" },
      { name: "description", content: "A polished, fully functional calculator for everyday arithmetic." },
      { property: "og:title", content: "CalC — Advanced Calculator" },
      { property: "og:description", content: "Thoughtful arithmetic, clear results, and a little more room to think." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="calculator-host">
      <iframe
        className="calculator-frame"
        src={`${import.meta.env.BASE_URL}CalC/index.html`}
        title="CalC Advanced Calculator"
      />
    </main>
  );
}
