import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthToken, AuthTokenDocument } from './auth-token.schema';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(AuthToken.name) private authTokenModel: Model<AuthTokenDocument>,
  ) {}

  async generateToken(employeeId: string, type: 'upload' | 'reminder' = 'upload'): Promise<string> {
    const token = uuidv4();
    const expiryHours = Number(process.env.TOKEN_EXPIRY_HOURS) || 72;
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

    await this.authTokenModel.create({ employeeId, token, expiresAt, type });
    return token;
  }

  async verifyToken(token: string): Promise<{ employeeId: string }> {
    const authToken = await this.authTokenModel.findOne({ token }).exec();

    if (!authToken) {
      throw new UnauthorizedException('Invalid token');
    }

    if (authToken.expiresAt < new Date()) {
      await this.authTokenModel.findByIdAndDelete(authToken._id);
      throw new UnauthorizedException('Token expired');
    }

    return { employeeId: authToken.employeeId.toString() };
  }

  async revokeToken(token: string): Promise<void> {
    await this.authTokenModel.deleteOne({ token });
  }
}
