import { IfcAPI } from 'web-ifc';

let ifcAPI;

// Function to initialize the IFC API
async function initializeIFC() {
    try {
        ifcAPI = new IfcAPI();
        await ifcAPI.Init();
        console.log('IFC API initialized successfully in worker.');
    } catch (error) {
        console.error('Error initializing IFC API in worker:', error);
    }
}

// Immediately initialize the IFC API
initializeIFC();

onmessage = async (e) => {
    // Ensure the IFC API is initialized
    if (!ifcAPI) {
        console.warn('IFC API not yet initialized.');
        postMessage({ error: 'IFC API not yet initialized.' });
        return;
    }

    const ifcData = e.data;

    try {
        // Validate that the received data is an ArrayBuffer
        if (!(ifcData instanceof ArrayBuffer)) {
            console.error('Received data is not an ArrayBuffer.');
            postMessage({ error: 'Received data is not an ArrayBuffer.' });
            return;
        }

        // Load the IFC model into the API
        const modelID = ifcAPI.OpenModel(ifcData);
        
        // Extract the spatial structure of the model
        const structured = await ifcAPI.GetSpatialStructure(modelID);
        
        // Send the structured data back to the main thread
        postMessage({ structured });

        // Close the model to release resources
        ifcAPI.CloseModel(modelID);
    } catch (error) {
        console.error('Error processing IFC data in worker:', error);
        postMessage({ error: error.message });
    }
};
