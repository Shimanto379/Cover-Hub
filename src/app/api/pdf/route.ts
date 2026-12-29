import fs from "node:fs";
import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { pdfExportRequestSchema } from "@/lib/schemas/cover";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { renderCoverHtmlForPdf } from "@/lib/pdf/render-html";

export const runtime = "nodejs";
export const maxDuration = 30;

function findLocalBrowserExecutable(): string | null {
  if (process.env.CHROMIUM_EXECUTABLE_PATH) {
    return process.env.CHROMIUM_EXECUTABLE_PATH;
  }

  const localAppData = process.env.LOCALAPPDATA ?? "";
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
          localAppData ? `${localAppData}\\Google\\Chrome\\Application\\chrome.exe` : "",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
          localAppData ? `${localAppData}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe` : "",
        ].filter(Boolean)
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
          ]
        : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  const rl = checkRateLimit(`pdf:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many PDF export requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = pdfExportRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { layout, data, fileName } = parsed.data;
  const safeFileName =
    fileName.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 80) || "cover-page";

  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;
  try {
    const isServerlessLinux =
      process.platform === "linux" && !process.env.CHROMIUM_EXECUTABLE_PATH;
    const executablePath = isServerlessLinux
      ? await chromium.executablePath()
      : findLocalBrowserExecutable();

    if (!executablePath) {
      return NextResponse.json(
        {
          error:
            "PDF engine executable not found on this machine. Use browser Print as fallback or set CHROMIUM_EXECUTABLE_PATH.",
          fallback: "print",
        },
        { status: 503 }
      );
    }

    browser = await puppeteer.launch({
      args: isServerlessLinux
        ? chromium.args
        : ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
      executablePath,
      headless: true,
    });

    const page = await browser.newPage();

    // Security: block all external network requests
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url === "about:blank") {
        void request.continue();
      } else {
        void request.abort();
      }
    });

    const html = await renderCoverHtmlForPdf(layout, data);
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF export failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json(
      {
        error: "PDF generation failed. You can use browser Print as a fallback.",
        fallback: "print",
      },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
