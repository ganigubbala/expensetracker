
import { handleGetUserProfile, handleChangePassword } from "./service/user.service.js";
import { response, getToken, verifyToken } from "./utils.js";

export const handler = async (event) => {
  const path = event.rawPath || event.path || "";
  
  try {
    const token = getToken(event);
    const decoded = verifyToken(token);

    if (path.includes("/profile")) {
      return handleGetUserProfile(event, decoded);
    } else if (path.includes("/changePassword")) {
      return handleChangePassword(event, decoded);
    } else {
      return response(404, { message: "Not found" });
    }
  } catch (err) {
    return response(401, { message: err.message });
  }
};
