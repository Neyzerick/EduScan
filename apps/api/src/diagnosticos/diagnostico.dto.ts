import { IsIn, IsInt, IsUUID, Min, Max, ValidateIf } from 'class-validator';
import { pasos, type Paso } from '../catalogo/rubrica';

export class InicioDto {
  @IsUUID() institutionId!: string;
  @IsUUID() competencyId!: string;
}
export class RespuestaDto {
  @IsUUID() requestId!: string;
  @IsInt() @Min(1) number!: number;
  @IsIn(pasos) step!: Paso;
  @ValidateIf((_, valor) => valor !== null)
  @IsInt()
  @Min(0)
  @Max(5)
  choice!: number | null;
}
