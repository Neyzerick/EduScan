import {
  IsDateString,
  IsIn,
  IsOptional,
  IsUUID,
  Matches,
} from 'class-validator';
export class Filtros {
  @IsOptional() @IsUUID() institutionId?: string;
  @IsOptional() @IsUUID() groupId?: string;
  @IsOptional() @IsUUID() studentId?: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) from!: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true }) to!: string;
}
export class Asignacion {
  @IsUUID() groupId!: string;
  @IsUUID() competencyId!: string;
}
export class Actividad {
  @IsUUID() studentId!: string;
  @IsIn(['paper', 'shop']) activity!: string;
}
