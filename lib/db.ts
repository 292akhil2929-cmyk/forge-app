import Dexie, { type Table } from "dexie";
import type { Notebook, Section, Page } from "@/types";

class ForgeDB extends Dexie {
  notebooks!: Table<Notebook>;
  sections!: Table<Section>;
  pages!: Table<Page>;

  constructor() {
    super("ForgeDB");
    this.version(1).stores({
      notebooks: "id, name, createdAt",
      sections:  "id, notebookId, name, createdAt",
      pages:     "id, sectionId, title, updatedAt, createdAt",
    });
  }
}

export const db = new ForgeDB();
