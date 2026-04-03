import jwt from "jsonwebtoken";

export const response = (statusCode, body) => ({
    statusCode,
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
});

export const verifyToken = (token) => {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded;
    } catch (err) {
        throw new Error("Invalid or expired token");
    }
};

export const getToken = (eventOrReq) => {
    // Support both Lambda events and Express requests
    let authHeader;
    
    if (eventOrReq.headers) {
        authHeader = eventOrReq.headers.authorization || eventOrReq.headers.Authorization;
    }
    
    if (!authHeader) {
        throw new Error("Missing authentication token");
    }
    return authHeader.replace("Bearer ", "");
};
