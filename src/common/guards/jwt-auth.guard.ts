// import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
// import { JwtService } from "@nestjs/jwt";

// @Injectable()
// export class JwtAuthGuard implements CanActivate{
//   constructor(private jwtService: JwtService){}
//   async canActivate(context: ExecutionContext):Promise<boolean>{
//     try {
//       const req = context.switchToHttp().getRequest()
//       let token = req.headers.authorization
//       if(!token) throw new UnauthorizedException()
      
//       token = token.split(" ")[1]

//       let user = await this.jwtService.verify(token)
//       req['user'] = user
//       console.log(token);
      
//       return true
//     } catch (error) {
//       throw new UnauthorizedException()
//     }
    
//   }
// }


import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    
    // 1. Authorization header borligini tekshirish
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException("Token topilmadi");
    }

    // 2. Format "Bearer <token>" ekanligini tekshirish
    const [type, token] = authHeader.split(" ");
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException("Noto'g'ri token formati");
    }

    try {
      // 3. Tokenni tekshirish
      const payload = await this.jwtService.verifyAsync(token);
      // console.log(payload);
      
      // 4. User ma'lumotlarini request-ga biriktirish
      // Endi Controller-da req.user orqali foydalanish mumkin
      request['user'] = payload;
      
      return true;
    } catch (error) {
      // Token muddati o'tgan yoki noto'g'ri bo'lsa
      throw new UnauthorizedException("Token yaroqsiz yoki muddati o'tgan");
    }
  }
}