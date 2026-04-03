
import { handleGetCatalog } from "./service/catalog.service.js";
import { response, getToken, verifyToken } from "./utils.js";

export const handler = async (event) => {
  const path = event.rawPath || event.path || "";

  try {
    const token = getToken(event);
    const decoded = verifyToken(token);

    if (path.includes("/catalog")) {
      const typesParam = event.queryStringParameters?.type || "CATEGORY";
      const types = typesParam.split(",");
      return handleGetCatalog(types);
    } else if (path.includes("/addCatalog")) {
      return handleAddCatalogItem(event, decoded);
    } else if (path.includes("/updateCatalog")) {
      return handleUpdateCatalogItem(event, decoded);
    } else if (path.includes("/deleteCatalog")) {
      // return handleDeleteCatalogItem(event, decoded);
    } else {
      return response(404, { message: "Not found" });
    }
  } catch (err) {
    return response(401, { message: err.message });
  }
};
