// Enum para o Status (espelhando o .NET)
export enum AssetStatus {
  EmEstoque = 1,
  EmUso = 2,
  EmManutencao = 3,
  Baixado = 4
}

// DTO para Categoria (necessário para o formulário)
export interface CategoryDto {
  id: string;
  name: string;
  description?: string;
}

// DTO para Localização (necessário para o formulário)
export interface LocationDto {
  id: string;
  name: string;
  building?: string;
  floor?: string;
}

// DTO para listagem de Ativos (espelha o AssetDto do .NET)
export interface AssetDto {
  id: string;
  name: string;
  description?: string;
  serialNumber: string;
  purchaseValue: number;
  purchaseDate: Date;
  status: string; // "EmUso", "EmEstoque", etc.
  categoryId: string;
  categoryName: string;
  locationId?: string;
  locationName?: string;
  assignedToUserId?: string;
  assignedToUserName?: string;
}

// DTO para criação (espelha o CreateAssetDto do .NET)
export interface CreateAssetDto {
  name: string;
  description?: string;
  serialNumber: string;
  purchaseValue: number;
  purchaseDate: Date;
  status: AssetStatus;
  categoryId: string;
  locationId?: string;
  assignedToUserId?: string;
}

// DTO para atualização (espelha o UpdateAssetDto do .NET)
export interface UpdateAssetDto {
  id: string;
  name: string;
  description?: string;
  purchaseValue: number;
  purchaseDate: Date;
  status: AssetStatus;
  categoryId: string;
  locationId?: string;
  assignedToUserId?: string;
}

export interface CreateOrUpdateCategoryDto {
  name: string;
  description?: string;
}

export interface CreateOrUpdateLocationDto {
  name: string;
  building?: string;
  floor?: string;
}
