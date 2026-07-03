import { createServerFn } from "@tanstack/react-start";
import Retell from "retell-sdk";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
const BASE = "https://api.retellai.com";

// Server function that proxies Retell API calls — avoids CORS entirely
// because the fetch happens on the server, not in the browser.
export const retellProxy = createServerFn({ method: "POST" })
  .validator(
    (input: { path: string; apiKey: string; method?: string; body?: string }) =>
      input,
  )
  .handler(async ({ data }) => {
    const { path, apiKey, method = "GET", body } = data;

    if (!apiKey) {
      return { error: "No API key provided", data: null };
    }

    try {
      const res = await fetch(`${BASE}${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        ...(body ? { body } : {}),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error(`Retell API ${res.status}: ${text}`);
        return { error: `Retell API ${res.status}: ${text}`, data: null };
      }

      const json = await res.json();
      return { error: null, data: json };
    } catch (err) {
      console.error("Retell API proxy error:", err);
      return {
        error: err instanceof Error ? err.message : "Unknown error",
        data: null,
      };
    }
  });

export const retellUploadProxy = createServerFn({ method: "POST" })
  .validator((input: {
    apiKey: string;
    knowledge_base_name: string;
    knowledge_base_urls?: string[];
    knowledge_base_texts?: { text: string; title: string }[];
    files?: { name: string; base64: string }[];
  }) => input)
  .handler(async ({ data }) => {
    const { apiKey, knowledge_base_name, knowledge_base_urls, knowledge_base_texts, files } = data;
    if (!apiKey) return { error: "No API key provided", data: null };

    const client = new Retell({ apiKey });
    const tempFiles: string[] = [];
    
    try {
      const uploadFiles: any[] = [];
      
      if (files && files.length > 0) {
        for (const file of files) {
          const tempPath = path.join(os.tmpdir(), `${Date.now()}_${file.name}`);
          const buffer = Buffer.from(file.base64.split(",")[1] || file.base64, "base64");
          fs.writeFileSync(tempPath, buffer);
          tempFiles.push(tempPath);
          uploadFiles.push(fs.createReadStream(tempPath));
        }
      }

      const payload: any = {
        knowledge_base_name,
      };
      
      if (knowledge_base_urls?.length) payload.knowledge_base_urls = knowledge_base_urls;
      if (knowledge_base_texts?.length) payload.knowledge_base_texts = knowledge_base_texts;
      if (uploadFiles.length) payload.knowledge_base_files = uploadFiles;

      const response = await client.knowledgeBase.create(payload);
      return { error: null, data: response };
    } catch (err: any) {
      console.error("Retell SDK Upload Error:", err);
      return { error: err.message || "Unknown upload error", data: null };
    } finally {
      // Clean up temp files
      for (const file of tempFiles) {
        try {
          fs.unlinkSync(file);
        } catch (e) {
          console.error("Failed to clean up temp file:", file);
        }
      }
    }
  });
