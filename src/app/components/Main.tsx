// Main.tsx
"use client";

import IFCTree from "./IFCTree";
//import IFCViewerComponent from "./IFCViewer";
import TextChat from "./TextChat";

export default function Main() {
  return (
    <div style={{ display: "flex", height: "100vh", flexDirection: "column" }}>
      <header style={{ textAlign: "center", padding: "1rem", backgroundColor: "#f0f0f0", fontSize: "1.5rem", fontWeight: "bold", color: "#333" }}>
        IFC Viewer Page
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        <IFCTree />
        <TextChat />
      </div>
    </div>
  );
}
