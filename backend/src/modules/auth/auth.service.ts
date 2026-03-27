import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MicrosoftAuthDto } from "./dto/microsoft-auth.dto";
import { MicrosoftOidcService } from "./microsoft-oidc.service";
import { UsersService } from '../user/user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly microsoftOidcService: MicrosoftOidcService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async loginWithMicrosoft(input: MicrosoftAuthDto) {
    const identity = await this.microsoftOidcService.validateMicrosoftUser({
      code: input.code,
      redirectUri: input.redirectUri,
      nonce: input.nonce,
    });

    if (!identity.microsoftId) {
      throw new UnauthorizedException("Microsoft did not return a stable subject identifier.");
    }

    const user = await this.usersService.saveUser({
      microsoftId: identity.microsoftId,
      email: identity.email,
      name: identity.name,
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      candidate: {
        id: user.id,
        email: user.email,
        name: user.name,
        lastLoginAt: user.lastLoginAt.toISOString(),
      },
    };
  }
}
