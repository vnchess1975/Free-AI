import * as fs from "fs";
import * as path from "path";
import { KnowledgeEntry } from "../core/types";

export class KnowledgeBase {
  private entries: KnowledgeEntry[] = [];

  constructor(customEntries?: KnowledgeEntry[]) {
    if (customEntries && customEntries.length > 0) {
      this.entries = customEntries;
    } else {
      this.entries = this.loadFromConfig();
    }
  }

  private loadFromConfig(): KnowledgeEntry[] {
    const cfgPath = path.resolve(__dirname, "../../config/kb.json");
    if (!fs.existsSync(cfgPath)) return [];
    const raw = fs.readFileSync(cfgPath, "utf-8");
    const parsed = JSON.parse(raw) as { entries?: KnowledgeEntry[] };
    return Array.isArray(parsed.entries) ? parsed.entries : [];
  }

  getEntries(): KnowledgeEntry[] {
    return this.entries;
  }

  addEntry(entry: KnowledgeEntry): void {
    this.entries.push(entry);
  }
}
