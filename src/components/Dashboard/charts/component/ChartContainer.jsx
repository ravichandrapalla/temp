// src/components/charts/ChartContainer.jsx
export default function ChartContainer({ title, children, styles }) {
  return (
    <div
      style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        marginBottom: "20px",
        ...styles,
      }}
    >
      {title && <h3 style={{ marginBottom: "16px" }}>{title}</h3>}
      <div style={{ width: "100%", height: "400px" }}>{children}</div>
    </div>
  );
}

// <ChartContainer title="Sales Over Time">
//   <LineChart
//     labels={["Jan", "Feb", "Mar"]}
//     data={[10, 20, 30]}
//     label="Sales"
//     color="#8884d8"
//   />
// </ChartContainer>
