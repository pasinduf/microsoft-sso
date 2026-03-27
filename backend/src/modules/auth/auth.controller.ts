import { Body, Controller, Get, Post } from '@nestjs/common';
import { MicrosoftAuthDto } from "./dto/microsoft-auth.dto";
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get("health")
  getHealth() {
    return { status: "ok" };
  }

  @Post("auth/microsoft")
  loginWithMicrosoft(@Body() body: MicrosoftAuthDto) {
    return this.authService.loginWithMicrosoft(body);
  }
}

