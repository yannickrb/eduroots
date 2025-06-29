import { Express, Request, Response, NextFunction } from "express";
import { isAuthenticated } from "./auth";
import { storage } from "./storage";
import { generatePdfDocument, generateWordDocument } from "./export";

export function registerResourceRoutes(app: Express) {
  // Get all resources for the current user
  app.get(
    "/api/resources",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const resources = await storage.getResources(req.user!.id);
        res.status(200).json(resources);
      } catch (error) {
        next(error);
      }
    }
  );

  // Get a specific resource
  app.get(
    "/api/resources/:id",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const resourceId = parseInt(req.params.id);
        if (isNaN(resourceId)) {
          return res.status(400).json({ message: "Invalid resource ID" });
        }

        const resource = await storage.getResource(resourceId);
        
        if (!resource) {
          return res.status(404).json({ message: "Resource not found" });
        }
        
        // Check if the resource belongs to the current user
        if (resource.userId !== req.user!.id) {
          return res.status(403).json({ message: "You don't have permission to access this resource" });
        }
        
        res.status(200).json(resource);
      } catch (error) {
        next(error);
      }
    }
  );

  // Save a new resource
  app.post(
    "/api/resources",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        // Add the current user's ID to the resource
        const resourceData = {
          ...req.body,
          userId: req.user!.id
        };
        
        const resource = await storage.createResource(resourceData);
        res.status(201).json(resource);
      } catch (error) {
        next(error);
      }
    }
  );

  // Delete a resource
  app.delete(
    "/api/resources/:id",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const resourceId = parseInt(req.params.id);
        if (isNaN(resourceId)) {
          return res.status(400).json({ message: "Invalid resource ID" });
        }

        const resource = await storage.getResource(resourceId);
        
        if (!resource) {
          return res.status(404).json({ message: "Resource not found" });
        }
        
        // Check if the resource belongs to the current user
        if (resource.userId !== req.user!.id) {
          return res.status(403).json({ message: "You don't have permission to delete this resource" });
        }
        
        await storage.deleteResource(resourceId);
        res.status(200).json({ message: "Resource deleted successfully" });
      } catch (error) {
        next(error);
      }
    }
  );

  // Export a resource as PDF or DOCX (GET route for direct downloads)
  app.get(
    "/api/resources/:id/export",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const resourceId = parseInt(req.params.id);
        if (isNaN(resourceId)) {
          return res.status(400).json({ message: "Invalid resource ID" });
        }

        const format = req.query.format as string;
        if (!format || (format !== "pdf" && format !== "docx")) {
          return res.status(400).json({ message: "Invalid format. Must be 'pdf' or 'docx'" });
        }

        const resource = await storage.getResource(resourceId);
        
        if (!resource) {
          return res.status(404).json({ message: "Resource not found" });
        }
        
        // Check if the resource belongs to the current user
        if (resource.userId !== req.user!.id) {
          return res.status(403).json({ message: "You don't have permission to export this resource" });
        }
        
        // Generate the document based on the requested format
        if (format === "pdf") {
          const pdfBuffer = await generatePdfDocument(resource);
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(resource.title)}.pdf"`);
          res.status(200).send(pdfBuffer);
        } else {
          const docxBuffer = await generateWordDocument(resource);
          res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
          res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(resource.title)}.docx"`);
          res.status(200).send(docxBuffer);
        }
      } catch (error) {
        next(error);
      }
    }
  );

  // Export a resource as PDF or DOCX (POST route for backward compatibility)
  app.post(
    "/api/resources/:id/export",
    isAuthenticated,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const resourceId = parseInt(req.params.id);
        if (isNaN(resourceId)) {
          return res.status(400).json({ message: "Invalid resource ID" });
        }

        const format = req.body.format;
        if (!format || (format !== "pdf" && format !== "docx")) {
          return res.status(400).json({ message: "Invalid format. Must be 'pdf' or 'docx'" });
        }

        const resource = await storage.getResource(resourceId);
        
        if (!resource) {
          return res.status(404).json({ message: "Resource not found" });
        }
        
        // Check if the resource belongs to the current user
        if (resource.userId !== req.user!.id) {
          return res.status(403).json({ message: "You don't have permission to export this resource" });
        }
        
        // Generate the document based on the requested format
        if (format === "pdf") {
          const pdfBuffer = await generatePdfDocument(resource);
          res.setHeader("Content-Type", "application/pdf");
          res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(resource.title)}.pdf"`);
          res.status(200).send(pdfBuffer);
        } else {
          const docxBuffer = await generateWordDocument(resource);
          res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
          res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(resource.title)}.docx"`);
          res.status(200).send(docxBuffer);
        }
      } catch (error) {
        next(error);
      }
    }
  );
}
