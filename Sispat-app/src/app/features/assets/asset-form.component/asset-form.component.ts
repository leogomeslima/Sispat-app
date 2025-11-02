import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common'; // Para ngIf, async pipe, etc.
import { Observable, finalize } from 'rxjs';

// Nossos Serviços e Modelos
import { AssetService } from '../../../core/services/asset.service';
import { CategoryService } from '../../../core/services/category.service';
import { LocationService } from '../../../core/services/location.service';
import { AssetDto, CategoryDto, CreateAssetDto, LocationDto, UpdateAssetDto } from '../../../core/models/asset.models';

// Imports do Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core'; // Necessário para o Datepicker
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,

    // Material
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './asset-form.component.html',
  styleUrl: './asset-form.component.css'
})
export class AssetFormComponent implements OnInit {

  // Injeção de dependência
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private assetService = inject(AssetService);
  private categoryService = inject(CategoryService);
  private locationService = inject(LocationService);

  // Propriedades do Formulário
  assetForm!: FormGroup;
  isEditMode = false;
  private assetId: string | null = null;

  // Estado de carregamento
  isLoading = false;
  isSubmitting = false;

  // Fontes de dados para os Selects
  categories$!: Observable<CategoryDto[]>;
  locations$!: Observable<LocationDto[]>;

  ngOnInit(): void {
    this.initForm();
    this.loadDropdownData();

    // Verifica se há um 'id' na rota
    this.route.paramMap.subscribe(params => {
      this.assetId = params.get('id');
      if (this.assetId) {
        this.isEditMode = true;
        this.loadAssetData(this.assetId);
      }
    });
  }

  // Inicializa o formulário (vazio)
  private initForm(): void {
    this.assetForm = this.fb.group({
      name: ['', Validators.required],
      serialNumber: ['', Validators.required],
      purchaseValue: [null, [Validators.required, Validators.min(0.01)]],
      purchaseDate: [null, Validators.required],
      categoryId: [null, Validators.required],
      locationId: [null], // Opcional
      status: [null, Validators.required],
      description: ['']
    });
  }

  // Busca dados para os <mat-select>
  private loadDropdownData(): void {
    this.categories$ = this.categoryService.getAllCategories();
    this.locations$ = this.locationService.getAllLocations();
  }

  // Busca dados do Ativo (se estiver em modo de edição)
  private loadAssetData(id: string): void {
    this.isLoading = true;
    this.assetService.getAssetById(id).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe(asset => {
      // Preenche o formulário com os dados do ativo
      this.assetForm.patchValue({
        ...asset,
        // O Status vem como string ("EmUso"), precisamos do número (Enum)
        status: this.convertStatusToEnum(asset.status)
      });
    });
  }

  // Salva (Cria ou Atualiza)
  onSubmit(): void {
    if (this.assetForm.invalid) {
      return; // Para se o formulário for inválido
    }

    this.isSubmitting = true;
    const formValue = this.assetForm.value;

    if (this.isEditMode && this.assetId) {
      // --- Modo EDIÇÃO ---
      const updateDto: UpdateAssetDto = {
        id: this.assetId,
        ...formValue
      };

      this.assetService.updateAsset(updateDto).pipe(
        finalize(() => this.isSubmitting = false)
      ).subscribe(() => {
        this.router.navigate(['/assets']); // Volta para a lista
      });

    } else {
      // --- Modo CRIAÇÃO ---
      const createDto: CreateAssetDto = formValue;

      this.assetService.createAsset(createDto).pipe(
        finalize(() => this.isSubmitting = false)
      ).subscribe(() => {
        this.router.navigate(['/assets']); // Volta para a lista
      });
    }
  }

  // Botão "Cancelar"
  onCancel(): void {
    this.router.navigate(['/assets']); // Volta para a lista
  }

  // Helper para converter Status (String -> Enum)
  private convertStatusToEnum(statusString: string): number {
    switch (statusString) {
      case 'EmEstoque': return 1;
      case 'EmUso': return 2;
      case 'EmManutencao': return 3;
      case 'Baixado': return 4;
      default: return 1;
    }
  }
}
