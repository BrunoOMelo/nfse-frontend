import { useState, useCallback } from 'react';
import validationService, { ValidationResponse, ValidationError } from '@/services/validationService';

export interface UseValidationReturn {
  isValidating: boolean;
  errors: ValidationError[];
  validateField: (field: string, value: any, validationType: ValidationType) => Promise<boolean>;
  validateData: (data: any, validationType: ValidationType) => Promise<boolean>;
  clearErrors: () => void;
  getFieldError: (field: string) => string | undefined;
}

export type ValidationType = 
  | 'participant' 
  | 'transportFlow' 
  | 'serviceComponent' 
  | 'documentAttachment' 
  | 'basicData'
  | 'serviceComponents'
  | 'transportFlows'
  | 'documentAttachments';

export const useValidation = (): UseValidationReturn => {
  const [isValidating, setIsValidating] = useState(false);
  const [errors, setErrors] = useState<ValidationError[]>([]);

  const validateField = useCallback(async (field: string, value: any, validationType: ValidationType): Promise<boolean> => {
    setIsValidating(true);
    setErrors([]);

    try {
      let response: ValidationResponse;

      switch (validationType) {
        case 'participant':
          response = await validationService.validateParticipant(value);
          break;
        case 'transportFlow':
          response = await validationService.validateTransportFlow(value);
          break;
        case 'serviceComponent':
          response = await validationService.validateServiceComponent(value);
          break;
        case 'documentAttachment':
          response = await validationService.validateDocumentAttachment(value);
          break;
        case 'basicData':
          response = await validationService.validateBasicData(value);
          break;
        case 'serviceComponents':
          response = await validationService.validateServiceComponents(value);
          break;
        case 'transportFlows':
          response = await validationService.validateTransportFlows(value);
          break;
        case 'documentAttachments':
          response = await validationService.validateDocumentAttachments(value);
          break;
        default:
          throw new Error(`Tipo de validaÃ§Ã£o nÃ£o suportado: ${validationType}`);
      }

      if (!response.valid && response.errors) {
        setErrors(response.errors);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Erro na validacao:', error);
      setErrors([{ field, fieldPath: field, message: 'Erro interno de validacao' }]);
      return false;
    } finally {
      setIsValidating(false);
    }
  }, []);

  const validateData = useCallback(async (data: any, validationType: ValidationType): Promise<boolean> => {
    return validateField('root', data, validationType);
  }, [validateField]);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const getFieldError = useCallback((field: string): string | undefined => {
    const error = errors.find(e => e.field === field);
    return error?.message;
  }, [errors]);

  return {
    isValidating,
    errors,
    validateField,
    validateData,
    clearErrors,
    getFieldError
  };
};

