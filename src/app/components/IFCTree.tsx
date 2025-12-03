"use client";

import React, { useEffect, useState } from "react";
import { IfcAPI } from "web-ifc";

interface Node {
  expressID: number;
  name: string;
  properties: Record<string, unknown>;
  children: Node[];
}

const IFCTree: React.FC = () => {
  const [tree, setTree] = useState<Node | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadIFC = async () => {
    try {
      // Initialize IfcAPI
      const ifcAPI = new IfcAPI();
            
      // Simple initialization without any parameters for latest version
      await ifcAPI.Init((fileName: string) => `/wasm/${fileName}`);
    
      // Verify initialization
      console.log('IFC API initialized');

      // Fetch IFC file from the API route
      const response = await fetch("/api/loadIfc");
      if (!response.ok) {
        throw new Error(`Failed to load IFC file: ${response.statusText}`);
      }

      const fileData = await response.arrayBuffer();
      const uint8ArrayData = new Uint8Array(fileData);

      // Open the IFC model
      const modelID = ifcAPI.OpenModel(uint8ArrayData, {
        COORDINATE_TO_ORIGIN: true
      });

      // Extract all elements and build a tree
      const rootNode: Node = await buildTree(ifcAPI, modelID);
      setTree(rootNode);

      // Close the model to free up resources
      ifcAPI.CloseModel(modelID);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error("Error loading IFC file:", error);
      setError(errorMessage);
    }
  };

  const buildTree = async (ifcAPI: IfcAPI, modelID: number): Promise<Node> => {
    const rootNode: Node = {
      expressID: 0,
      name: "IFC Root",
      properties: {},
      children: [],
    };

    try {
      const allIDs = ifcAPI.GetAllLines(modelID);
      
      for (const id of allIDs) {
        try {
          const properties = ifcAPI.GetLine(modelID, id);
          const typeName = properties.constructor.name || 'Unknown Type';

          rootNode.children.push({
            expressID: id,
            name: properties.Name?.value || `${typeName} ${id}`,
            properties,
            children: [],
          });
        } catch (err) {
          console.warn(`Failed to fetch properties for ID ${id}:`, err);
        }
      }
    } catch (err) {
      console.error("Error building tree:", err);
    }

    return rootNode;
  };

  const renderTree = (node: Node) => (
    <li key={node.expressID} className="my-2">
      <div className="flex items-center">
        <strong className="mr-2">{node.name}</strong>
        <span className="text-sm text-gray-500">(ID: {node.expressID})</span>
      </div>
      {node.children.length > 0 && (
        <ul className="ml-4 mt-1 border-l-2 border-gray-200 pl-4">
          {node.children.map(renderTree)}
        </ul>
      )}
    </li>
  );

  useEffect(() => {
    loadIFC();
  }, []);

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-md">
        <h2 className="text-lg font-semibold mb-2">Error Loading IFC</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">IFC Tree Viewer</h1>
      {tree ? (
        <ul className="space-y-2">{renderTree(tree)}</ul>
      ) : (
        <div className="flex items-center space-x-2">
          <div className="animate-spin h-5 w-5 border-2 border-blue-500 rounded-full border-t-transparent"></div>
          <p>Loading IFC structure...</p>
        </div>
      )}
    </div>
  );
};

export default IFCTree;