🚀 Microsoft SSO Implementation
This module handles the secure authentication of candidates using the Microsoft OpenID Connect (OIDC) flow. It facilitates a secure server-to-server exchange of authorization codes for verified identity claims.

🛠 High-Level Flow
Frontend Initiation: The React public-portal redirects the user to Microsoft with openid, profile, and email scopes.

Authorization Code: Microsoft redirects back to the frontend with a code and state.

Identity Exchange: The frontend calls POST /auth/microsoft with the code, redirectUri, and nonce.

Verification: The backend exchanges the code for an id_token, verifies the signature via JOSE and Microsoft’s JWKS, and synchronizes the user profile in PostgreSQL.

🔑 Required Access & Credentials
To run this module, you must have an active application in the Microsoft Developer Portal with the "Sign In with Microsoft using OpenID Connect" product enabled.

1. Environment Variables (.env)
Ensure the following keys are configured in your NestJS environment

 MS_CLIENT_ID - The Client ID from Microsoft Portal

 MS_CLIENT_SECRET - The Client Secret from Microsoft Portal

 MS_REDIRECT_URI - The exact callback URL registered in Microsoft

 MS_TENANT_ID - Secret key used to sign the internal api calls later

2. IAM & Network Permissions
Outbound Traffic: The server must be allowed to make HTTPS requests to https://www.microsoftonline.com

Database: Access to a PostgreSQL instance with a User entity containing microsoftId, email, and name.

📝 Technical Implementation Details
Key Dependencies
jose: Used for low-level JWT verification, JWKS fetching, and claim validation.

fetch (Native/Undici): Used for server-to-server OIDC token exchange.

Security Considerations
State & Nonce: The implementation validates the state (via frontend-to-backend consistency) to prevent CSRF. The nonce validation is handled gracefully to account for OIDC provider inconsistencies.

JWKS Caching: The OpenID configuration and Public Key Set (JWKS) are cached in-memory to reduce latency and avoid hitting Microsoft rate limits.

Stateless Auth: Upon successful login, the backend issues a local JWT, keeping the system scalable and decoupled from Microsoft's session.

🚀 How to Test
Start the NestJS server: npm run start:dev.
Trigger a login from the public-portal React application.