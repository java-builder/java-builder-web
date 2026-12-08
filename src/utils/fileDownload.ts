import { AxiosResponse, isAxiosError } from "axios";

function parseFilename(contentDisposition: string | undefined, fallback: string): string {
  if (!contentDisposition) return fallback;

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, "").trim());
    } catch {
      // fall through to standard filename parsing
    }
  }

  const asciiMatch = contentDisposition.match(/filename=([^;]+)/i);
  if (asciiMatch?.[1]) {
    const cleaned = asciiMatch[1].replace(/["']/g, "").trim();
    if (cleaned) return cleaned;
  }

  return fallback;
}

export function downloadBlobFromResponse(
  response: AxiosResponse<Blob>,
  fallbackFilename: string,
): void {
  const filename = parseFilename(
    response.headers["content-disposition"],
    fallbackFilename,
  );
  const blobUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export async function extractBlobErrorMessage(
  error: unknown,
  fallbackMessage: string,
): Promise<string> {
  if (isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text) as { message?: string };
      if (parsed?.message) return parsed.message;
    } catch {
      // ignore non-JSON blob error bodies
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallbackMessage;
}
