import { promises as fs } from "node:fs";
import path from "node:path";

const API_DIRECTORY = path.join(process.cwd(), "src", "app", "api");
const ROUTE_FILE_PATTERN = /^route\.(ts|js)$/;
const METHOD_PATTERN = /export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\b/g;
const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;
const EXCLUDED_PATHS = new Set(["/api/swagger"]);

type HttpMethod = (typeof HTTP_METHODS)[number];
type OpenApiMethod = Lowercase<HttpMethod>;

type OpenApiParameter = {
  in: "path" | "query" | "header";
  name: string;
  required?: boolean;
  description?: string;
  schema: Record<string, unknown>;
};

type OpenApiOperation = {
  operationId: string;
  tags: string[];
  summary: string;
  description?: string;
  parameters?: OpenApiParameter[];
  requestBody?: Record<string, unknown>;
  responses: Record<string, { description: string }>;
};

type OperationOverride = {
  summary?: string;
  description?: string;
  parameters?: OpenApiParameter[];
  requestBodySchemaName?: string;
  responses?: Record<string, { description: string }>;
};

const OPERATION_OVERRIDES: Record<string, OperationOverride> = {
  "GET /api/movies": {
    summary: "لیست فیلم‌ها",
    description: "دریافت لیست فیلم‌ها با قابلیت فیلتر، مرتب‌سازی، دریافت آمار یا گزینه‌های فرم.",
    parameters: [
      {
        in: "query",
        name: "search",
        description: "جستجو در عنوان فیلم",
        schema: { type: "string" },
      },
      {
        in: "query",
        name: "genreId",
        description: "فیلتر براساس شناسه ژانر",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "year",
        description: "فیلتر براساس سال انتشار",
        schema: { type: "integer", minimum: 1900 },
      },
      {
        in: "query",
        name: "sort",
        description: "روش مرتب‌سازی",
        schema: { type: "string", enum: ["newest", "oldest", "highestRated"] },
      },
      {
        in: "query",
        name: "take",
        description: "تعداد خروجی (حداکثر 100)",
        schema: { type: "integer", minimum: 1, maximum: 100 },
      },
      {
        in: "query",
        name: "options",
        description: "اگر `1` باشد، گزینه‌های ژانر و بازیگر برمی‌گردد.",
        schema: { type: "string", enum: ["1"] },
      },
      {
        in: "query",
        name: "stats",
        description: "اگر `1` باشد، آمار کلی سامانه برمی‌گردد.",
        schema: { type: "string", enum: ["1"] },
      },
    ],
  },
  "POST /api/movies": {
    summary: "ایجاد فیلم",
    description: "ثبت فیلم جدید به همراه ژانرها و بازیگران.",
    requestBodySchemaName: "MovieInput",
  },
  "GET /api/movies/{id}": {
    summary: "جزئیات فیلم",
    description: "دریافت اطلاعات کامل فیلم به‌همراه امتیازها، نقدها و فیلم‌های مشابه.",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر جاری برای محاسبه `userRating` (اختیاری)",
        schema: { type: "integer", minimum: 1 },
      },
    ],
  },
  "PUT /api/movies/{id}": {
    summary: "ویرایش فیلم",
    description: "به‌روزرسانی اطلاعات کامل فیلم.",
    requestBodySchemaName: "MovieInput",
  },
  "DELETE /api/movies/{id}": {
    summary: "حذف فیلم",
    description: "حذف یک فیلم با شناسه مشخص.",
  },
  "GET /api/genres": {
    summary: "لیست ژانرها",
    description: "دریافت همه ژانرها.",
  },
  "POST /api/ratings": {
    summary: "ثبت یا ویرایش امتیاز",
    description: "ثبت امتیاز کاربر برای یک فیلم (upsert).",
    requestBodySchemaName: "RatingInput",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "userId",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
    ],
  },
  "POST /api/reviews": {
    summary: "ثبت نقد",
    description: "ثبت نقد متنی کاربر برای یک فیلم.",
    requestBodySchemaName: "ReviewInput",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "userId",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
    ],
  },
  "GET /api/watchlist": {
    summary: "دریافت واچ‌لیست",
    description: "دریافت واچ‌لیست کاربر جاری.",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر (اختیاری)",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "userId",
        description: "شناسه کاربر (اختیاری)",
        schema: { type: "integer", minimum: 1 },
      },
    ],
  },
  "POST /api/watchlist": {
    summary: "افزودن به واچ‌لیست",
    description: "افزودن یک فیلم به واچ‌لیست کاربر.",
    requestBodySchemaName: "WatchlistInput",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "userId",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
    ],
    responses: {
      "201": { description: "آیتم واچ‌لیست ایجاد شد." },
      "400": { description: "ورودی نامعتبر است." },
      "409": { description: "فیلم قبلا در واچ‌لیست ثبت شده است." },
      "503": { description: "خطای سرویس یا پایگاه داده." },
    },
  },
  "DELETE /api/watchlist": {
    summary: "حذف از واچ‌لیست",
    description: "حذف یک فیلم از واچ‌لیست کاربر.",
    requestBodySchemaName: "WatchlistInput",
    parameters: [
      {
        in: "header",
        name: "x-user-id",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
      {
        in: "query",
        name: "userId",
        description: "شناسه کاربر در صورت عدم ارسال `userId` داخل body",
        schema: { type: "integer", minimum: 1 },
      },
    ],
  },
};

function normalizeApiSegment(segment: string) {
  if (!segment || (segment.startsWith("(") && segment.endsWith(")")) || segment.startsWith("@")) {
    return null;
  }

  const optionalCatchAll = segment.match(/^\[\[\.\.\.(.+)\]\]$/);
  if (optionalCatchAll) {
    return `{${optionalCatchAll[1]}}`;
  }

  const catchAll = segment.match(/^\[\.\.\.(.+)\]$/);
  if (catchAll) {
    return `{${catchAll[1]}}`;
  }

  const dynamicSegment = segment.match(/^\[(.+)\]$/);
  if (dynamicSegment) {
    return `{${dynamicSegment[1]}}`;
  }

  return segment;
}

function toApiPath(routeFilePath: string) {
  const relativePath = path.relative(API_DIRECTORY, routeFilePath).replace(/\\/g, "/");
  const routeDirectory = path.posix.dirname(relativePath);
  const rawSegments = routeDirectory === "." ? [] : routeDirectory.split("/");
  const normalizedSegments = rawSegments
    .map((segment) => normalizeApiSegment(segment))
    .filter((segment): segment is string => Boolean(segment));

  return `/api${normalizedSegments.length ? `/${normalizedSegments.join("/")}` : ""}`;
}

function extractMethods(fileContent: string) {
  const discovered = new Set<HttpMethod>();

  for (const match of fileContent.matchAll(METHOD_PATTERN)) {
    const method = match[1] as HttpMethod;
    discovered.add(method);
  }

  return HTTP_METHODS.filter((method) => discovered.has(method));
}

function toOperationId(method: HttpMethod, apiPath: string) {
  const normalizedPath = apiPath
    .replace(/^\/api\/?/, "")
    .replace(/[{}]/g, "")
    .split("/")
    .filter(Boolean)
    .join("_");

  return `${method.toLowerCase()}_${normalizedPath || "root"}`;
}

function toTag(apiPath: string) {
  const segments = apiPath.split("/").filter(Boolean);
  return segments[1] ?? segments[0] ?? "api";
}

function buildPathParameters(apiPath: string): OpenApiParameter[] {
  const params: OpenApiParameter[] = [];

  for (const match of apiPath.matchAll(/\{([^}]+)\}/g)) {
    const name = match[1];
    params.push({
      in: "path",
      name,
      required: true,
      description: `شناسه مسیر ${name}`,
      schema: {
        type: name.toLowerCase().includes("id") ? "integer" : "string",
        ...(name.toLowerCase().includes("id") ? { minimum: 1 } : {}),
      },
    });
  }

  return params;
}

function defaultResponses(method: HttpMethod): Record<string, { description: string }> {
  if (method === "GET") {
    return {
      "200": { description: "درخواست با موفقیت انجام شد." },
      "400": { description: "درخواست نامعتبر است." },
      "404": { description: "منبع موردنظر پیدا نشد." },
      "503": { description: "خطای سرویس یا پایگاه داده." },
    };
  }

  if (method === "POST") {
    return {
      "201": { description: "منبع با موفقیت ایجاد شد." },
      "400": { description: "ورودی نامعتبر است." },
      "503": { description: "خطای سرویس یا پایگاه داده." },
    };
  }

  if (method === "PUT" || method === "PATCH") {
    return {
      "200": { description: "منبع با موفقیت به‌روزرسانی شد." },
      "400": { description: "ورودی نامعتبر است." },
      "404": { description: "منبع موردنظر پیدا نشد." },
      "503": { description: "خطای سرویس یا پایگاه داده." },
    };
  }

  if (method === "DELETE") {
    return {
      "200": { description: "منبع با موفقیت حذف شد." },
      "400": { description: "درخواست نامعتبر است." },
      "404": { description: "منبع موردنظر پیدا نشد." },
      "503": { description: "خطای سرویس یا پایگاه داده." },
    };
  }

  return {
    "200": { description: "درخواست با موفقیت انجام شد." },
  };
}

function buildRequestBody(schemaName: string) {
  return {
    required: true,
    content: {
      "application/json": {
        schema: {
          $ref: `#/components/schemas/${schemaName}`,
        },
      },
    },
  };
}

function buildOperation(method: HttpMethod, apiPath: string): OpenApiOperation {
  const key = `${method} ${apiPath}`;
  const override = OPERATION_OVERRIDES[key];

  const pathParameters = buildPathParameters(apiPath);
  const mergedParameters = [...pathParameters, ...(override?.parameters ?? [])];

  return {
    operationId: toOperationId(method, apiPath),
    tags: [toTag(apiPath)],
    summary: override?.summary ?? `${method} ${apiPath}`,
    ...(override?.description ? { description: override.description } : {}),
    ...(mergedParameters.length ? { parameters: mergedParameters } : {}),
    ...(override?.requestBodySchemaName
      ? {
          requestBody: buildRequestBody(override.requestBodySchemaName),
        }
      : {}),
    responses: override?.responses ?? defaultResponses(method),
  };
}

async function findRouteFiles(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nestedResults = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return findRouteFiles(absolutePath);
      }

      if (entry.isFile() && ROUTE_FILE_PATTERN.test(entry.name)) {
        return [absolutePath];
      }

      return [];
    }),
  );

  return nestedResults.flat();
}

function buildSchemas() {
  return {
    MovieInput: {
      type: "object",
      additionalProperties: false,
      required: [
        "title",
        "description",
        "posterUrl",
        "releaseYear",
        "durationMinutes",
        "country",
        "language",
        "director",
        "genreIds",
        "actorIds",
      ],
      properties: {
        title: { type: "string", minLength: 1, maxLength: 255 },
        description: { type: "string", minLength: 10 },
        posterUrl: { type: "string", format: "uri" },
        releaseYear: { type: "integer", minimum: 1900 },
        durationMinutes: { type: "integer", minimum: 30, maximum: 500 },
        country: { type: "string", minLength: 2, maxLength: 120 },
        language: { type: "string", minLength: 2, maxLength: 120 },
        director: { type: "string", minLength: 2, maxLength: 120 },
        genreIds: {
          type: "array",
          minItems: 1,
          items: { type: "integer", minimum: 1 },
        },
        actorIds: {
          type: "array",
          minItems: 1,
          items: { type: "integer", minimum: 1 },
        },
      },
    },
    RatingInput: {
      type: "object",
      additionalProperties: false,
      required: ["movieId", "value"],
      properties: {
        movieId: { type: "integer", minimum: 1 },
        value: { type: "integer", minimum: 1, maximum: 5 },
        userId: { type: "integer", minimum: 1 },
      },
    },
    ReviewInput: {
      type: "object",
      additionalProperties: false,
      required: ["movieId", "content"],
      properties: {
        movieId: { type: "integer", minimum: 1 },
        content: { type: "string", minLength: 5, maxLength: 1200 },
        userId: { type: "integer", minimum: 1 },
      },
    },
    WatchlistInput: {
      type: "object",
      additionalProperties: false,
      required: ["movieId"],
      properties: {
        movieId: { type: "integer", minimum: 1 },
        userId: { type: "integer", minimum: 1 },
      },
    },
  };
}

export async function generateOpenApiDocument() {
  const files = await findRouteFiles(API_DIRECTORY);
  const paths: Record<string, Partial<Record<OpenApiMethod, OpenApiOperation>>> = {};

  for (const file of files) {
    const apiPath = toApiPath(file);
    if (EXCLUDED_PATHS.has(apiPath)) {
      continue;
    }

    const fileContent = await fs.readFile(file, "utf-8");
    const methods = extractMethods(fileContent);
    if (!methods.length) {
      continue;
    }

    const pathItem: Partial<Record<OpenApiMethod, OpenApiOperation>> = paths[apiPath] ?? {};
    for (const method of methods) {
      const operation = buildOperation(method, apiPath);
      pathItem[method.toLowerCase() as OpenApiMethod] = operation;
    }

    paths[apiPath] = pathItem;
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "MovieHub API",
      version: "1.0.0",
      description: "مستندات API پروژه MovieHub",
    },
    servers: [
      {
        url: "/",
        description: "Current server",
      },
    ],
    paths,
    components: {
      schemas: buildSchemas(),
    },
  };
}
