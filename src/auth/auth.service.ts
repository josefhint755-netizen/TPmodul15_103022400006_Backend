import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    if (
      email !== 'admin@gmail.com' ||
      password !== '123456'
    ) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = {
      sub: 1,
      email: email,
    };

    return {
      message: 'Login berhasil',
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
