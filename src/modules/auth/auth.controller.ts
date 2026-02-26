import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    @ApiOperation({ summary: 'Register a new Clinic (Tenant) and the first Admin user' })
    @ApiResponse({ status: 201, description: 'Tenant and Admin created successfully.' })
    @ApiResponse({ status: 409, description: 'Clinic name or Email already exists.' })
    async register(@Body() registerDto: RegisterDto) {
        return this.authService.registerTenant(registerDto);
    }

    @Post('login')
    @ApiOperation({ summary: 'Login for all Clinic Staff' })
    @ApiResponse({ status: 200, description: 'JWT Token generated successfully.' })
    @ApiResponse({ status: 401, description: 'Invalid Credentials.' })
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto);
    }
}
