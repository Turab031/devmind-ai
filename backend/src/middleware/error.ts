import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/errors";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ message: "Route not found." });
};

// Centralized error handling: never leak stack traces to clients.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: err.issues[0]?.message ?? "Invalid input." });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: "Something went wrong on our side. Try again." });
};
