import { Resource } from "@shared/schema";
import { Buffer } from "buffer";
import puppeteer from "puppeteer";
import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";

// Generate a PDF document from a resource
export async function generatePdfDocument(resource: Resource): Promise<Buffer> {
  try {
    // Create HTML content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${resource.title}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            padding: 40px; 
            max-width: 800px; 
            margin: 0 auto;
            line-height: 1.6;
          }
          h1 { 
            color: #1E88E5; 
            border-bottom: 2px solid #1E88E5;
            padding-bottom: 10px;
            margin-bottom: 30px;
          }
          .info { 
            background: #f5f5f5; 
            padding: 15px; 
            border-radius: 5px; 
            margin-bottom: 30px; 
            font-size: 14px;
          }
          .content { 
            white-space: pre-wrap; 
            font-size: 14px;
            line-height: 1.8;
          }
          .meta { display: inline-block; margin-right: 20px; }
        </style>
      </head>
      <body>
        <h1>${resource.title}</h1>
        <div class="info">
          <div class="meta"><strong>Grade:</strong> ${resource.grade}</div>
          <div class="meta"><strong>Subject:</strong> ${resource.subject}</div>
          <div class="meta"><strong>Type:</strong> ${resource.type}</div>
          <div class="meta"><strong>Topic:</strong> ${resource.topic}</div>
          <div class="meta"><strong>Language:</strong> ${resource.language}</div>
        </div>
        <div class="content">${resource.content}</div>
      </body>
      </html>
    `;

    // Use Puppeteer to generate PDF
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: {
        top: '20mm',
        right: '20mm',
        bottom: '20mm',
        left: '20mm'
      },
      printBackground: true
    });
    
    await browser.close();
    return Buffer.from(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error('Failed to generate PDF document');
  }
}

// Generate a Word document from a resource
export async function generateWordDocument(resource: Resource): Promise<Buffer> {
  try {
    // Create a proper Word document using the docx library
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: resource.title,
                bold: true,
                size: 32,
                color: "1E88E5"
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          
          // Resource info
          new Paragraph({
            children: [
              new TextRun({
                text: `Grade: ${resource.grade} | Subject: ${resource.subject} | Type: ${resource.type}`,
                italics: true,
                size: 20,
                color: "666666"
              })
            ]
          }),
          
          new Paragraph({
            children: [
              new TextRun({
                text: `Topic: ${resource.topic} | Language: ${resource.language}`,
                italics: true,
                size: 20,
                color: "666666"
              })
            ]
          }),
          
          // Empty line
          new Paragraph({ children: [] }),
          
          // Content
          new Paragraph({
            children: [
              new TextRun({
                text: resource.content,
                size: 22
              })
            ]
          })
        ]
      }]
    });

    // Generate the document buffer
    const buffer = await Packer.toBuffer(doc);
    return buffer;
  } catch (error) {
    console.error('Word generation error:', error);
    throw new Error('Failed to generate Word document');
  }
}