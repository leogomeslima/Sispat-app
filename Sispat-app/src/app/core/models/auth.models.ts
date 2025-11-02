// DTOs de Request (Login e Registro)
// (Espelha os DTOs do .NET)
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  fullName: string;
  email: string;
  password: string;
}

// DTO de Resposta
// (Espelha o AuthResponseDto do .NET)
export interface AuthResponseDto {
  isSuccess: boolean;
  message: string;
  token?: string;
  tokenExpiration?: Date;
  fullName?: string;
  email?: string;
}
