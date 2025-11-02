import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AssetDto, CreateAssetDto, UpdateAssetDto } from '../models/asset.models';

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private http = inject(HttpClient);

  // A URL base da API de Ativos
  // O proxy (proxy.conf.json) redirecionará para o .NET
  private apiUrl = '/api/Assets';

  // --- Métodos CRUD ---

  getAllAssets(): Observable<AssetDto[]> {
    return this.http.get<AssetDto[]>(this.apiUrl);
  }

  getAssetById(id: string): Observable<AssetDto> {
    return this.http.get<AssetDto>(`${this.apiUrl}/${id}`);
  }

  createAsset(dto: CreateAssetDto): Observable<AssetDto> {
    return this.http.post<AssetDto>(this.apiUrl, dto);
  }

  updateAsset(dto: UpdateAssetDto): Observable<void> {
    // O .NET retorna 204 No Content, por isso o Observable<void>
    return this.http.put<void>(this.apiUrl, dto);
  }

  deleteAsset(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // (Poderíamos adicionar serviços de Categoria e Localização aqui também)
}
