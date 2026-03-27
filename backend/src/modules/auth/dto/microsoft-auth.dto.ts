import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class MicrosoftAuthDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsUrl({
    require_tld: false,
  })
  redirectUri!: string;

  @IsString()
  @IsNotEmpty()
  nonce!: string;
}

