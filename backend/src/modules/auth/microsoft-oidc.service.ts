import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, jwtVerify } from 'jose';


type MicrosoftIdentity = {
  microsoftId: string;
  email: string | null;
  name: string | null;
};


@Injectable()
export class MicrosoftOidcService {
  private readonly logger = new Logger(MicrosoftOidcService.name);
  private readonly jwks;

  constructor(private readonly configService: ConfigService) {
    this.jwks = createRemoteJWKSet(new URL("https://login.microsoftonline.com/common/discovery/v2.0/keys"));
  }

  async validateMicrosoftUser(input: { code: string; redirectUri: string; nonce: string }): Promise<MicrosoftIdentity> {
    const clientId = this.configService.getOrThrow<string>("MS_CLIENT_ID");
    const clientSecret = this.configService.getOrThrow<string>("MS_CLIENT_SECRET");
    const redirectUri = this.configService.getOrThrow<string>("MS_REDIRECT_URI");
    const tenant = this.configService.getOrThrow<string>("MS_TENANT_ID") || "common";

    if (input.redirectUri !== redirectUri) {
      throw new BadRequestException("Redirect URI does not match the configured Microsoft callback.");
    }

    const response = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code: input.code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        scope: "openid profile email User.Read",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      this.logger.warn(`Microsoft token exchange failed with status ${response.status}. Body: ${data}`);
      throw new UnauthorizedException("Microsoft rejected the authorization code exchange. Check the client credentials.");
    }

    try {
      const { payload } = await jwtVerify(data.id_token, this.jwks, {
        audience: clientId,
      });

      const expectedIssuer = `https://login.microsoftonline.com/${payload.tid}/v2.0`;

      if (payload.iss !== expectedIssuer) {
        throw new UnauthorizedException("Invalid Token Issuer");
      }

      return {
        microsoftId: payload.oid as string,
        email: (payload.email || payload.preferred_username) as string,
        name: payload.name as string,
      };
    } catch (error) {
      throw new UnauthorizedException("Invalid Microsoft ID Token");
    }
  }
}
