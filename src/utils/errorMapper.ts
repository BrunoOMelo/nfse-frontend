import { ValidationError } from '@/services/validationService';

export interface ErrorMap {
  [fieldPath: string]: ValidationError;
}

export class ErrorMapper {
  private errors: ValidationError[] = [];
  private errorMap: ErrorMap = {};

  constructor(errors: ValidationError[] = []) {
    this.errors = errors;
    this.buildErrorMap();
  }

  private buildErrorMap() {
    this.errorMap = {};
    this.errors.forEach(error => {
      this.errorMap[error.fieldPath] = error;
    });
  }

  hasError(fieldPath: string): boolean {
    return fieldPath in this.errorMap;
  }

  getError(fieldPath: string): ValidationError | undefined {
    return this.errorMap[fieldPath];
  }

  getErrorMessage(fieldPath: string): string | undefined {
    return this.errorMap[fieldPath]?.message;
  }

  getRejectedValue(fieldPath: string): string | undefined {
    return this.errorMap[fieldPath]?.rejectedValue;
  }

  getAllErrors(): ValidationError[] {
    return this.errors;
  }

  getErrorsByContext(context: string): ValidationError[] {
    return this.errors.filter(error => 
      error.fieldPath.startsWith(context)
    );
  }

  getErrorsForParticipant(participantType: 'emitente' | 'remetente' | 'destinatario'): ValidationError[] {
    return this.getErrorsByContext(participantType);
  }

  getErrorsForFlows(): ValidationError[] {
    return this.getErrorsByContext('fluxos');
  }

  getErrorsForComponents(): ValidationError[] {
    return this.getErrorsByContext('componentes');
  }

  getErrorsForDocuments(): ValidationError[] {
    return this.getErrorsByContext('documentos');
  }

  getErrorsForBasicData(): ValidationError[] {
    return this.getErrorsByContext('dadosBasicos');
  }

  // Método para obter erros agrupados por seção
  getErrorsBySection() {
    return {
      emitente: this.getErrorsForParticipant('emitente'),
      remetente: this.getErrorsForParticipant('remetente'),
      destinatario: this.getErrorsForParticipant('destinatario'),
      fluxos: this.getErrorsForFlows(),
      componentes: this.getErrorsForComponents(),
      documentos: this.getErrorsForDocuments(),
      dadosBasicos: this.getErrorsForBasicData()
    };
  }

  // Método para verificar se há erros em uma seção específica
  hasErrorsInSection(section: string): boolean {
    const sectionErrors = this.getErrorsBySection()[section as keyof ReturnType<typeof this.getErrorsBySection>];
    return sectionErrors && sectionErrors.length > 0;
  }

  // Método para obter resumo de erros
  getErrorSummary() {
    const sections = this.getErrorsBySection();
    const summary: { [key: string]: number } = {};
    
    Object.entries(sections).forEach(([section, errors]) => {
      if (errors && errors.length > 0) {
        summary[section] = errors.length;
      }
    });
    
    return summary;
  }
}

// Função utilitária para criar um ErrorMapper
export const createErrorMapper = (errors: ValidationError[]): ErrorMapper => {
  return new ErrorMapper(errors);
};

// Função utilitária para mapear erros de um campo específico
export const getFieldError = (errors: ValidationError[], fieldPath: string): ValidationError | undefined => {
  const mapper = createErrorMapper(errors);
  return mapper.getError(fieldPath);
};

// Função utilitária para verificar se um campo tem erro
export const hasFieldError = (errors: ValidationError[], fieldPath: string): boolean => {
  const mapper = createErrorMapper(errors);
  return mapper.hasError(fieldPath);
};
