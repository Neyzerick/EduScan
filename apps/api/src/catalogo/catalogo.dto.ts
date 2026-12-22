import { Type } from 'class-transformer';
import { Rubrica } from './rubrica';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
  ValidateIf,
  IsObject,
} from 'class-validator';

export class ConsultaGrado {
  @IsOptional() @IsIn(['5', '6']) grade?: string;
}

export class CompetenciaDto {
  @Matches(/^[A-Z][A-Z0-9_-]{1,39}$/) code!: string;
  @IsIn([5, 6]) grade!: number;
  @IsString() @Length(2, 120) @Matches(/\S/) title!: string;
  @IsString() @Length(3, 500) @Matches(/\S/) objective!: string;
}

export class RelacionDto {
  @IsUUID() priorId!: string;
}

class VarianteDto {
  @ValidateIf((_, valor) => valor !== undefined)
  @IsObject()
  @ValidateNested()
  @Type(() => Rubrica)
  rubric?: Rubrica;
  @IsString() @Length(3, 600) @Matches(/\S/) prompt!: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @Length(1, 500, { each: true })
  @Matches(/\S/, { each: true })
  steps!: string[];
  @IsString() @Length(1, 500) @Matches(/\S/) solution!: string;
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @Length(1, 500, { each: true })
  @Matches(/\S/, { each: true })
  hints!: string[];
}

export class VersionDto {
  @IsString() @Length(3, 500) @Matches(/\S/) objective!: string;
  @IsInt() @Min(1) @Max(3) difficulty!: number;
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(10)
  @ArrayUnique((v: VarianteDto) =>
    typeof v?.prompt === 'string' ? v.prompt.trim().toLowerCase() : null,
  )
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => VarianteDto)
  variants!: VarianteDto[];
}
