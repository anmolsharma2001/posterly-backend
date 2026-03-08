import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async register(dto: Partial<User>) {
    const existing = await this.userModel.findOne({ email: dto.email });
    if (existing) throw new ConflictException('Email already registered');

    const pass = dto.passwordHash || '';
    const passwordHash = await bcrypt.hash(pass, 10);
    const user = new this.userModel({ ...dto, passwordHash });
    await user.save();
    return { id: user._id, name: user.name, email: user.email, role: user.role };
  }

  async login(email: string, pass: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(pass, user.passwordHash);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return { id: user._id, name: user.name, email: user.email, role: user.role };
  }
}
