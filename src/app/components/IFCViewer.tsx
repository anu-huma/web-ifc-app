"use client";

import { IfcViewerAPI } from "web-ifc-viewer";
import { useEffect, useRef } from "react";

const IFCViewerComponent = () => {
  const containerRef = useRef<HTMLDivElement | null>(null); // Specify the type
  const viewerRef = useRef<IfcViewerAPI | null>(null); // Store the viewer instance

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) {
      // Avoid initializing the viewer if it already exists
      console.log(
        !containerRef.current
          ? "Container ref not yet available."
          : "Viewer already initialized."
      );
      return;
    }

    // Initialize the IFC Viewer
    viewerRef.current = new IfcViewerAPI({ container: containerRef.current });

    const init = async () => {
      try {
        // Check WASM file
        const wasmResponse = await fetch("/wasm/web-ifc.wasm");
        if (!wasmResponse.ok) {
          throw new Error(`WASM file not found at /wasm/web-ifc.wasm`);
        }
        console.log("WASM file fetched");

        // Check IFC file
        const ifcResponse = await fetch("/ifc/example.ifc");
        if (!ifcResponse.ok) {
          throw new Error(`IFC file not found at /ifc/example.ifc`);
        }
        console.log("IFC file fetched");

        if (viewerRef.current) {
          // Set WASM path
          viewerRef.current.IFC.setWasmPath("/wasm/");

          // Enable Web Workers
          const workerURL = new URL(
            "/worker/IFCWorker.mjs",
            window.location.origin
          ).href;
          console.log("Worker URL:", workerURL);

          viewerRef.current.IFC.loader.ifcManager.useWebWorkers(true, workerURL);
          console.log("Web Workers enabled");

          // Load the IFC file
          await viewerRef.current.IFC.loadIfcUrl("/ifc/example.ifc");
          console.log("IFC file loaded successfully.");
        }
      } catch (error) {
        console.error("Error initializing IFC viewer:", error);
      }
    };

    init().catch(console.error);

    return () => {
      // Dispose viewer on unmount
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, []);

  return (
    <main ref={containerRef} style={{ flex: 1, backgroundColor: "blue" }} />
  );
};

export default IFCViewerComponent;
