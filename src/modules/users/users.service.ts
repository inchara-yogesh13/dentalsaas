import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';
import { BaseService } from '../../common/base/base.service';

@Injectable()
export class UsersService extends BaseService<UserDocument> {
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
    ) {
        super(userModel);
    }

    async findByEmailForAuth(email: string): Promise<UserDocument | null> {
        // Requires getting the passwordHash for login, ignoring tenant filtering at login stage since email is global
        return this.userModel.findOne({ email }).select('+passwordHash').exec();
    }

    async checkEmailExists(email: string): Promise<boolean> {
        const user = await this.userModel.findOne({ email }).exec();
        return !!user;
    }
}
