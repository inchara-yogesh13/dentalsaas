import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: 'Smile Dental Clinic' })
    @IsString()
    clinicName: string;

    @ApiProperty({ example: 'Dr. John Doe' })
    @IsString()
    userName: string;

    @ApiProperty({ example: 'admin@smiledental.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Str0ngP@ssw0rd!' })
    @IsString()
    @MinLength(8)
    password: string;
}
