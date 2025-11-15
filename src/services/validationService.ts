import { API_BASE_URL } from '@/lib/api';
import { authorizedFetch } from '@/services/httpClient';

const VALIDATION_ENDPOINTS = {
  PARTICIPANT: `${API_BASE_URL}/api/validation/participant`,
  TRANSPORT_FLOW: `${API_BASE_URL}/api/validation/transport-flow`,
  SERVICE_COMPONENT: `${API_BASE_URL}/api/validation/service-component`,
  DOCUMENT_ATTACHMENT: `${API_BASE_URL}/api/validation/document-attachment`,
  BASIC_DATA: `${API_BASE_URL}/api/validation/basic-data`,
  SERVICE_COMPONENTS: `${API_BASE_URL}/api/validation/service-components`,
  TRANSPORT_FLOWS: `${API_BASE_URL}/api/validation/transport-flows`,
  DOCUMENT_ATTACHMENTS: `${API_BASE_URL}/api/validation/document-attachments`,
};

export interface ValidationError {
  field: string;
  message: string;
  rejectedValue?: string;
  fieldPath: string; // Caminho completo do campo no frontend (ex: "emitente.cnpj")
}

export interface ValidationResponse {
  valid: boolean;
  errors?: ValidationError[];
  message: string;
}

export interface ParticipantData {
  fieldPath?: string; // Caminho do campo no frontend (ex: "emitente.cnpj")
  nomeRazaoSocial: string;
  cnpj: string;
  ie?: string;
  logradouro: string;
  numero: string;
  bairro?: string;
  municipio: string;
  uf: string;
  cep: string;
  complemento?: string;
  telefone?: string;
  email?: string;
}

export interface TransportFlowData {
  fieldPath?: string; // Caminho do campo no frontend (ex: "fluxos[0].pontoOrigem")
  pontoOrigem: string;
  pontoDestino: string;
  observacoes?: string;
}

export interface ServiceComponentData {
  fieldPath?: string; // Caminho do campo no frontend (ex: "componentes[0].nomeComponente")
  nomeComponente: string;
  valorComponente: number;
  descricao?: string;
}

export interface DocumentAttachmentData {
  fieldPath?: string; // Caminho do campo no frontend (ex: "documentos[0].tipoDocumento")
  tipoDocumento: string;
  chaveDocumento: string;
}

export interface BasicDataValidation {
  fieldPath?: string; // Caminho do campo no frontend (ex: "dadosBasicos.naturezaOperacao")
  naturezaOperacao: string;
  cfop: string;
  modal: string;
  produtoPredominante?: string;
  especieVolumes?: string;
  marcaVolumes?: string;
  observacoes?: string;
}


class ValidationService {
  private async validateData<T>(endpoint: string, data: T): Promise<ValidationResponse> {
    try {
      const response = await authorizedFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Erro na validação: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro ao validar dados:', error);
      return {
        valid: false,
        message: 'Erro de conexão com o servidor de validação',
        errors: []
      };
    }
  }

  // Variante que retorna o corpo mesmo quando HTTP != 2xx
  private async validateDataWithBody<T>(endpoint: string, data: T): Promise<ValidationResponse> {
    try {
      const response = await authorizedFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      let payload: any = null;
      try { payload = await response.json(); } catch { payload = null; }

      if (!response.ok) {
        if (payload && typeof payload === 'object' && 'valid' in payload) {
          return payload as ValidationResponse;
        }
        return {
          valid: false,
          message: `Erro na valida��ǜo: ${response.status} ${response.statusText}`,
          errors: [],
        };
      }
      return payload as ValidationResponse;
    } catch (error) {
      console.error('Erro ao validar dados:', error);
      return { valid: false, message: 'Erro de conexo com o servidor de validao', errors: [] };
    }
  }

  async validateParticipant(data: ParticipantData): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.PARTICIPANT, data);
  }

  async validateTransportFlow(data: TransportFlowData): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.TRANSPORT_FLOW, data);
  }

  async validateServiceComponent(data: ServiceComponentData): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.SERVICE_COMPONENT, data);
  }

  async validateDocumentAttachment(data: DocumentAttachmentData): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.DOCUMENT_ATTACHMENT, data);
  }

  async validateBasicData(data: BasicDataValidation): Promise<ValidationResponse> {
    return this.validateDataWithBody(VALIDATION_ENDPOINTS.BASIC_DATA, data);
  }

  async validateServiceComponents(data: ServiceComponentData[]): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.SERVICE_COMPONENTS, data);
  }

  async validateTransportFlows(data: TransportFlowData[]): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.TRANSPORT_FLOWS, data);
  }

  async validateDocumentAttachments(data: DocumentAttachmentData[]): Promise<ValidationResponse> {
    return this.validateData(VALIDATION_ENDPOINTS.DOCUMENT_ATTACHMENTS, data);
  }

}

export default new ValidationService();
