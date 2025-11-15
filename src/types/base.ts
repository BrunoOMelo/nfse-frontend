export interface Base {
  id: string;
  identificacao: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string;
  tipoBase: TipoBase;
  ativo: boolean;
  
  // Responsible data
  responsavelNome: string;
  responsavelSobrenome: string;
  responsavelCpf: string;
  responsavelTelefone: string;
  responsavelEmail: string;
  
  // Address
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  municipio: string;
  uf: string;
  cep: string;
  pais: string;
  
  // Operational data
  capacidadeArmazenamento?: number;
  areaTotal?: number;
  licencaAmbiental: string;
  
  // Contact data
  telefonePrincipal: string;
  telefoneSecundario: string;
  emailPrincipal: string;
  emailSecundario: string;
  
  // Audit data
  dataCriacao: string;
  dataAtualizacao?: string;
  usuarioCriacao: string;
  usuarioAtualizacao: string;
}

export interface BaseRequest {
  identificacao: string;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  inscricaoEstadual: string;
  inscricaoMunicipal: string;
  tipoBase: TipoBase;
  ativo: boolean;
  
  // Responsible data
  responsavelNome: string;
  responsavelSobrenome: string;
  responsavelCpf: string;
  responsavelTelefone: string;
  responsavelEmail: string;
  
  // Address
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  municipio: string;
  uf: string;
  cep: string;
  pais: string;
  
  // Operational data
  capacidadeArmazenamento?: number;
  areaTotal?: number;
  licencaAmbiental: string;
  
  // Contact data
  telefonePrincipal: string;
  telefoneSecundario: string;
  emailPrincipal: string;
  emailSecundario: string;
}

export interface BaseConfiguration {
  id: string;
  baseId: string;
  chave: string;
  valor: string;
  tipoDado: string;
  descricao: string;
  categoria: string;
  sensiveis: boolean;
  ativo: boolean;
  dataCriacao: string;
  dataAtualizacao?: string;
  usuarioCriacao: string;
  usuarioAtualizacao: string;
}

export interface BaseConfigurationRequest {
  baseId: string;
  chave: string;
  valor: string;
  tipoDado: string;
  descricao: string;
  categoria: string;
  sensiveis: boolean;
  ativo: boolean;
}

export enum TipoBase {
  CENTRO_OPERACIONAL = 'CENTRO_OPERACIONAL',
  LOJA = 'LOJA',
  QUIOSQUE = 'QUIOSQUE',
  CONTAINER = 'CONTAINER'
}

export const TIPO_BASE_LABELS = {
  [TipoBase.CENTRO_OPERACIONAL]: 'Centro Operacional',
  [TipoBase.LOJA]: 'Loja',
  [TipoBase.QUIOSQUE]: 'Quiosque',
  [TipoBase.CONTAINER]: 'ContÃªiner'
};

export const UF_OPTIONS = [
  { value: 'AC', label: 'Acre' },
  { value: 'AL', label: 'Alagoas' },
  { value: 'AP', label: 'Amapá¡' },
  { value: 'AM', label: 'Amazonas' },
  { value: 'BA', label: 'Bahia' },
  { value: 'CE', label: 'Ceará¡' },
  { value: 'DF', label: 'Distrito Federal' },
  { value: 'ES', label: 'Espírito Santo' },
  { value: 'GO', label: 'GoiÃ¡s' },
  { value: 'MA', label: 'Maranhão£o' },
  { value: 'MT', label: 'Mato Grosso' },
  { value: 'MS', label: 'Mato Grosso do Sul' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'PA', label: 'Pará¡' },
  { value: 'PB', label: 'ParáÃ­ba' },
  { value: 'PR', label: 'ParánÃ¡' },
  { value: 'PE', label: 'Pernambuco' },
  { value: 'PI', label: 'Piauí' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'RN', label: 'Rio Grande do Norte' },
  { value: 'RS', label: 'Rio Grande do Sul' },
  { value: 'RO', label: 'Rondônia' },
  { value: 'RR', label: 'Roraima' },
  { value: 'SC', label: 'Santa Catarina' },
  { value: 'SP', label: 'SÃ£o Paulo' },
  { value: 'SE', label: 'Sergipe' },
  { value: 'TO', label: 'Tocantins' }
];


