import {
  ArrayMaxSize,
  ArrayMinSize,
  IsInt,
  IsUUID,
  IsArray,
  Length,
  Matches,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { pasos } from '../catalogo/pasos';

export class PistaDto {
  @IsUUID() taskId!: string;
  @IsInt() @Min(1) @Max(3) level!: number;
}

export class RespuestaDto {
  @IsUUID() taskId!: string;
  @ValidateIf((_, v) => v !== undefined)
  @Length(1, 500)
  @Matches(/\S/)
  answer?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsArray()
  @ArrayMinSize(pasos.length)
  @ArrayMaxSize(pasos.length)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(5, { each: true })
  choices?: number[];
}

export type Accion =
  | { type: 'view' | 'start' | 'pause' | 'resume' }
  | { type: 'hints'; hint: PistaDto }
  | { type: 'answers'; answer: RespuestaDto };
