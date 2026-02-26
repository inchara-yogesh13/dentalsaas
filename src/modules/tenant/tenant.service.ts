import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tenant, TenantDocument } from './tenant.schema';
import slugify from 'slugify';

@Injectable()
export class TenantService {
    constructor(
        @InjectModel(Tenant.name) private tenantModel: Model<TenantDocument>,
    ) { }

    async createTenant(name: string): Promise<TenantDocument> {
        const slug = slugify(name, { lower: true, strict: true });

        const existingTenant = await this.tenantModel.findOne({ slug }).exec();
        if (existingTenant) {
            throw new ConflictException('A clinic with a similar name already exists.');
        }

        const newTenant = new this.tenantModel({ name, slug });
        return newTenant.save();
    }

    async findBySlug(slug: string): Promise<TenantDocument | null> {
        return this.tenantModel.findOne({ slug }).exec();
    }
}
