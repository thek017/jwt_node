// 1. Read Token
// 2. Verify Token
// 3. Extract userId
// 4. Call next()


/*
Request
   │
   ▼
Read Authorization Header
   │
   ▼
Header exists?
   │
No ───► 401 Unauthorized
   │
Yes
   │
   ▼
Extract Token
   │
   ▼
Verify Token
   │
Invalid ─► 401 Unauthorized
   │
Valid
   │
   ▼
Extract userId
   │
   ▼
Attach to req
   │
   ▼
next()



Payload move to sign
    │
    ▼
jwt.sign() sign generate token
    │
    ▼
JWT Token. token generated move to verify
    │
    ▼
jwt.verify() verify token and return payload user id
    │
    ▼
Payload gets user id decoded adn verify from env

*/

const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }

    const token = authHeader.split(" ")[1]; // Extract the token from the "Bearer <token>" format in the Authorization header
    try{
            const decoded = jwt.verify(token, process.env.JWT_SECRET); // Verify the token using the secret key from environment variables 

            req.user = decoded; // Attach the decoded payload (userId) to the request object for further use in the route handlers
            next(); // Call the next middleware or route handler
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid token",
        });
    }
    
};

module.exports = authMiddleware;