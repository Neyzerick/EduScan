import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsObject,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export { pasos, type Paso } from './pasos';

class Comprobacion {
  @Length(3, 240) @Matches(/\S/) instruction!: string;
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(6)
  @ArrayUnique((s: unknown) =>
    typeof s === 'string' ? s.trim().toLowerCase() : null,
  )
  @Length(1, 200, { each: true })
  @Matches(/\S/, { each: true })
  options!: string[];
  @IsInt() @Min(0) @Max(5) correct!: number;
}

export class Rubrica {
  @IsObject()
  @ValidateNested()
  @Type(() => Comprobacion)
  interpretation!: Comprobacion;
  @IsObject() @ValidateNested() @Type(() => Comprobacion) data!: Comprobacion;
  @IsObject()
  @ValidateNested()
  @Type(() => Comprobacion)
  vocabulary!: Comprobacion;
  @IsObject()
  @ValidateNested()
  @Type(() => Comprobacion)
  operation!: Comprobacion;
  @IsObject()
  @ValidateNested()
  @Type(() => Comprobacion)
  calculation!: Comprobacion;
}
