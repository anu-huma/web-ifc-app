import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public/ifc/example.ifc");

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "IFC file not found" }, { status: 404 });
    }

    // Read the file as binary data
    const fileData = fs.readFileSync(filePath);

    // Return the binary file data with appropriate headers
    return new NextResponse(fileData, {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream", // Binary data content type
        "Content-Disposition": `attachment; filename="example.ifc"`, // Optional: Suggests the filename for download
      },
    });
  } catch (error) {
    console.error("Error loading IFC file:", error);
    return NextResponse.json({ error: "Failed to load IFC file" }, { status: 500 });
  }
}
