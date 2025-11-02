import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common'; // Para ngIf/ngFor
import { AssetService } from '../../../core/services/asset.service';
import { AssetDto } from '../../../core/models/asset.models';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component/confirm-dialog.component';

// --- Imports do Angular Material ---
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-asset-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink, // Para o botão "Novo Ativo"

    // --- Módulos do Material ---
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './asset-list.html',
  styleUrl: './asset-list.css'
})
export class AssetListComponent implements OnInit {

  // Injeção de dependência
  private assetService = inject(AssetService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  // Propriedades
  public assets: AssetDto[] = [];
  public isLoading = true;

  // Define as colunas que a tabela do Material vai exibir
  public displayedColumns: string[] = [
    'name',
    'serialNumber',
    'categoryName',
    'locationName',
    'status',
    'purchaseDate',
    'actions' // Coluna customizada para botões
  ];

  ngOnInit(): void {
    this.loadAssets();
  }

  loadAssets(): void {
    this.isLoading = true;
    this.assetService.getAllAssets().subscribe({
      next: (data) => {
        this.assets = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar ativos:', err);
        this.isLoading = false;
        // (idealmente, mostrar uma notificação de erro)
      }
    });
  }

  // --- 4. Implemente o método deleteAsset ---
  deleteAsset(id: string, name: string): void {
    // Abre o diálogo de confirmação
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmar Exclusão',
        message: `Você tem certeza que deseja excluir o ativo "${name}"? Esta ação é irreversível.`
      }
    });

    // Escuta a resposta do diálogo
    dialogRef.afterClosed().subscribe(result => {
      // Se o usuário clicou em "Confirmar" (result === true)
      if (result) {
        this.assetService.deleteAsset(id).subscribe({
          next: () => {
            // Sucesso! Recarrega a lista
            this.loadAssets();
            // (Idealmente, mostre um "Toast" de sucesso aqui)
          },
          error: (err) => {
            console.error('Erro ao deletar ativo:', err);
            // (Idealmente, mostre um "Toast" de erro aqui)
          }
        });
      }
    });
  }
}
