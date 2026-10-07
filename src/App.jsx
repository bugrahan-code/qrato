import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <>
      {/* Sabit gradient arka plan katmanı */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, #ffffff 0%, #eff6ff 40%, #dbeafe 100%)",
        }}
        aria-hidden="true"
      />
      <AppRoutes />
    </>
  );
}