"use client";

import { IfcViewerAPI } from "web-ifc-viewer";
import { useEffect, useRef } from "react";

export default function IFCViewer() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log("Component mounted");

    if (!containerRef.current) {
      console.log("Container ref not yet available.");
      return;
    }

    // Create IFC Viewer
    const viewer = new IfcViewerAPI({ container: containerRef.current });

    const init = async () => {
      try {
        // Check if required files exist
        console.log("Checking files...");

        // Check WASM file
        const wasmResponse = await fetch("/wasm/web-ifc.wasm");
        if (!wasmResponse.ok) {
          console.error("WASM file not found at /wasm/web-ifc.wasm");
          throw new Error(`Failed to fetch WASM: ${wasmResponse.status}`);
        }
        console.log("WASM file found.");

        // Check IFC file
        const ifcResponse = await fetch("/ifc/example.ifc");
        if (!ifcResponse.ok) {
          console.error("IFC file not found at /ifc/example.ifc");
          throw new Error(`Failed to fetch IFC: ${ifcResponse.status}`);
        }
        console.log("IFC file found.");

        // Set WASM path
        viewer.IFC.setWasmPath("/wasm/");

        // Enable Web Workers
        const workerURL = new URL('/worker/IFCWorker.worker.mjs', window.location.origin).href;

        // Pass the worker URL (not the worker instance) to `useWebWorkers`
        await viewer.IFC.loader.ifcManager.useWebWorkers(true, workerURL);  // Don't need to store `workerResponse`

        // Optionally, listen for messages from the worker if needed
        const worker = new Worker(workerURL, { type: 'module' });

        worker.onmessage = (event) => {
          const { structured, error } = event.data;
          if (error) {
            console.error('Error from worker:', error);
          } else {
            console.log('Structured data:', structured);
          }
        };

        // Load IFC model
        await viewer.IFC.loadIfcUrl("/ifc/example.ifc");
        console.log("IFC file loaded successfully.");
      } catch (error) {
        console.error("Error initializing IFC viewer:", error);
      }
    };

    init().catch(console.error);  // Handle errors during init

    return () => {
      viewer.dispose();
    };
  }, []);

  return (
    <div style={{ display: "flex", height: "100vh", flexDirection: "column" }}>
      <header style={{ textAlign: "center", padding: "1rem", backgroundColor: "#f0f0f0", fontSize: "1.5rem", fontWeight: "bold", color: "#333" }}>
        IFC Viewer Page
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        <aside style={{ width: "20%", backgroundColor: "#e8e8e8", padding: "1rem", overflowY: "auto", color: "#333" }}>
          <h3 style={{ color: "#222" }}>Countries & Cities</h3>
          <ul>
            <li>USA<ul><li>New York</li><li>Los Angeles</li></ul></li>
            <li>India<ul><li>Mumbai</li><li>Delhi</li></ul></li>
            <li>Germany<ul><li>Berlin</li><li>Munich</li></ul></li>
          </ul>
        </aside>

        <main ref={containerRef} style={{ flex: 1, backgroundColor: "#d0d0d0" }} />

        <aside style={{ width: "20%", backgroundColor: "#f7f7f7", padding: "1rem", overflowY: "auto", color: "#333" }}>
          <h3 style={{ color: "#222" }}>Information</h3>
          <p>This panel contains a long text about IFC viewing and its related features...</p>
        </aside>
      </div>
    </div>
  );
}
