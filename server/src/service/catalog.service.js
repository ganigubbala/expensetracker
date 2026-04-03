import db from "../db.js";
import { response } from "../utils.js";

export const handleGetCatalog = async (types) => {
  try {
    const catalogData = {};

    for (const type of types) {
      const items = db.prepare(
        "SELECT SK as value, label FROM catalog WHERE PK = ?"
      ).all(type);
      catalogData[type] = items;
    }

    return response(200, {
      message: "Catalog retrieved successfully",
      catalog: catalogData
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleAddCatalogItem = async (event, decoded) => {
  try {
    const { type, value, label } = JSON.parse(event.body || "{}");
    if (!type || !value || !label) {
      return response(400, { message: "Type, value and label are required" });
    }
    db.prepare(
      "INSERT OR REPLACE INTO catalog (PK, SK, label) VALUES (?, ?, ?)"
    ).run(type, value, label);

    return response(201, {
      message: "Catalog item added successfully",
      item: { PK: type, SK: value, label }
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleUpdateCatalogItem = async (event, decoded) => {
  try {
    const { type, value, label } = JSON.parse(event.body || "{}");
    if (!type || !value || !label) {
      return response(400, { message: "Type, value and label are required" });
    }
    db.prepare(
      "UPDATE catalog SET label = ? WHERE PK = ? AND SK = ?"
    ).run(label, type, value);

    return response(200, {
      message: "Catalog item updated successfully",
      item: { PK: type, SK: value, label }
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleDeleteCatalogItem = async (event, decoded) => {
  try {
    const { type, value } = JSON.parse(event.body || "{}");
    if (!type || !value) {
      return response(400, { message: "Type and value are required" });
    }
    db.prepare("DELETE FROM catalog WHERE PK = ? AND SK = ?").run(type, value);

    return response(200, {
      message: "Catalog item deleted successfully",
      item: { PK: type, SK: value }
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};