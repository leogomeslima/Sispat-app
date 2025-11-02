import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocationDto, CreateOrUpdateLocationDto } from '../models/asset.models';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private http = inject(HttpClient);
  private apiUrl = '/api/Locations';

  getAllLocations(): Observable<LocationDto[]> {
    return this.http.get<LocationDto[]>(this.apiUrl);
  }

  getLocationById(id: string): Observable<LocationDto> {
    return this.http.get<LocationDto>(`${this.apiUrl}/${id}`);
  }

  createLocation(dto: CreateOrUpdateLocationDto): Observable<LocationDto> {
    return this.http.post<LocationDto>(this.apiUrl, dto);
  }

  updateLocation(id: string, dto: CreateOrUpdateLocationDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  deleteLocation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
