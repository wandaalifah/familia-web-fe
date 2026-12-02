/** One problem the server reported for one record of a batch request. */
export interface BatchRecordError {
  /** Position of the record in the request (0-based). */
  index: number;
  /** Form field the problem belongs to; absent when it concerns the record as a whole. */
  field?: string;
  message: string;
}

/** Thrown by the batch mutation so the form can show the errors on the right records. */
export class MedicalRecordBatchError extends Error {
  readonly recordErrors: BatchRecordError[];

  constructor(message: string, recordErrors: BatchRecordError[]) {
    super(message);
    this.name = "MedicalRecordBatchError";
    this.recordErrors = recordErrors;
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Zod issue paths arrive as ["records", 1, "vaccine_name"]; tolerate "records.1.vaccine_name" too.
const toPathSegments = (path: unknown): Array<string | number> => {
  if (Array.isArray(path)) return path as Array<string | number>;
  if (typeof path === "string") {
    return path
      .split(".")
      .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  }
  return [];
};

const fromValidationIssues = (errors: unknown[]): BatchRecordError[] =>
  errors.flatMap((issue) => {
    if (!isObject(issue) || typeof issue.message !== "string") return [];
    const [root, index, field] = toPathSegments(issue.path);
    if (root !== "records" || typeof index !== "number") return [];
    return [
      {
        index,
        field: typeof field === "string" ? field : undefined,
        message: issue.message,
      },
    ];
  });

// Job-level failures are prefixed with the record index: "records.2: Pet not found"
const RECORD_MESSAGE = /^records\.(\d+):\s*([\s\S]*)$/;

const fromRecordMessage = (message: unknown): BatchRecordError[] => {
  if (typeof message !== "string") return [];
  const match = RECORD_MESSAGE.exec(message);
  return match ? [{ index: Number(match[1]), message: match[2] }] : [];
};

/**
 * Reads the response body of a failed batch request and returns the problems that
 * can be tied to a specific record. Anything else is left to the generic error toast.
 */
export const parseBatchRecordErrors = (body: unknown): BatchRecordError[] => {
  if (!isObject(body)) return [];
  if (Array.isArray(body.errors)) {
    return fromValidationIssues(body.errors);
  }
  return fromRecordMessage(body.message);
};

/** The server's own message when it sent one (the generic `error` field is just "Bad Request"). */
export const readServerMessage = (body: unknown, fallback: string): string =>
  isObject(body) && typeof body.message === "string" ? body.message : fallback;
