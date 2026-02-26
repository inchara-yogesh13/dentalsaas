import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { TenantService } from '../tenant/tenant.service';
import { Role } from '../../common/constants/roles.constant';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private tenantService: TenantService,
        private jwtService: JwtService,
    ) { }

    async registerTenant(registerDto: RegisterDto) {
        const { clinicName, userName, email, password } = registerDto;

        // Check if user already exists
        const userExists = await this.usersService.checkEmailExists(email);
        if (userExists) {
            throw new ConflictException('Email already in use.');
        }

        // 1. Create Tenant
        const tenant = await this.tenantService.createTenant(clinicName);

        // 2. Hash Password
        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(password, salt);

        // 3. Create Admin User
        const user = await this.usersService.create(tenant._id.toString(), {
            name: userName,
            email,
            passwordHash,
            role: Role.ADMIN,
        });

        const payload = { sub: user._id, email: user.email, role: user.role, tenantId: user.tenantId };

        return {
            access_token: this.jwtService.sign(payload),
            tenant: { name: tenant.name, slug: tenant.slug },
            user: { name: user.name, email: user.email, role: user.role },
        };
    }

    async login(loginDto: LoginDto) {
        const user = await this.usersService.findByEmailForAuth(loginDto.email);

        if (!user || !(await bcrypt.compare(loginDto.password, user.passwordHash))) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = { sub: user._id, email: user.email, role: user.role, tenantId: user.tenantId };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId
            }
        };
    }
}
