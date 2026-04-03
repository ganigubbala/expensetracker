import { handleLoginUser, handleRegisterUser } from "./service/auth.service.js";
import { response } from "./utils.js";

export const handler = async (event) => {
  const path = event.rawPath || event.path || "";

  try {
    if (path.includes("/register")) {
      return handleRegisterUser(event);
    } else if (path.includes("/login")) {
      return handleLoginUser(event);
    } else {
      return response(404, { message: "Not found" });
    }
  } catch (err) {
    return response(401, { message: err.message });
  }
};
