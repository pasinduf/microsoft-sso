import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

export type UserInput = {
  microsoftId: string;
  email: string | null;
  name: string | null;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async saveUser(input: UserInput) {
    const existing = await this.usersRepository.findOne({
      where: {
        microsoftId: input.microsoftId,
      },
    });

    const user = existing ?? this.usersRepository.create();
    if (!existing) {
      user.microsoftId = input.microsoftId;
      user.email = input.email;
      user.name = input.name;
    }
    user.lastLoginAt = new Date();

    return this.usersRepository.save(user);
  }
}
