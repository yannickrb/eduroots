import { Resource } from "@shared/schema";
import { Buffer } from "buffer";
import { generatePDF } from "./pdf";

// Generate a PDF document from a resource
export async function generatePdfDocument(resource: Resource): Promise<Buffer> {
  try {
    return await generatePDF({
      title: resource.title,
      content: resource.content
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw new Error("Failed to generate PDF document");
  }
}

// Generate a Word document from a resource
export async function generateWordDocument(resource: Resource): Promise<Buffer> {
  try {
    // This is a placeholder implementation since we can't install docx
    // In a real implementation, you would use the docx library to create a Word document
    
    // Create a simple XML representation of a Word document for now
    const xmlContent = `
      <?xml version="1.0" encoding="UTF-8" standalone="yes"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:body>
          <w:p>
            <w:r>
              <w:t>${resource.title}</w:t>
            </w:r>
          </w:p>
          <w:p>
            <w:r>
              <w:t>Grade: ${resource.grade} | Subject: ${resource.subject} | Type: ${resource.type}</w:t>
            </w:r>
          </w:p>
          <w:p>
            <w:r>
              <w:t>Topic: ${resource.topic} | Language: ${resource.language}</w:t>
            </w:r>
          </w:p>
          <w:p>
            <w:r>
              <w:t>Generated on: ${resource.createdAt?.toLocaleDateString() || 'Unknown date'}</w:t>
            </w:r>
          </w:p>
          <w:p>
            <w:r>
              <w:t>${resource.content}</w:t>
            </w:r>
          </w:p>
        </w:body>
      </w:document>
    `;
    
    // For now, just return the XML as a buffer
    // In a real implementation, you would create a proper DOCX file
    return Buffer.from(xmlContent);
  } catch (error) {
    console.error("Error generating Word document:", error);
    throw new Error("Failed to generate Word document");
  }
}
