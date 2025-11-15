'use client';

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Input, Select, DatePicker, InputNumber, Form, Space, Divider, Collapse, Tag, Button, Table } from 'antd';
import { 
  FileTextOutlined, 
  TruckOutlined, 
  UserOutlined, 
  EnvironmentOutlined,
  BankOutlined,
  FileOutlined,
  DollarOutlined,
  PlusOutlined,
  DeleteOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { Panel } = Collapse;

interface CteBasicDataStepProps {
  form: any;
  originalCte: any;
  onFieldChange?: (field: string, value: any) => void;
  validationErrors?: { [fieldPath: string]: string };
}

interface FluxoTransporte {
  id: string;
  pontoOrigem: string;
  pontoDestino: string;
  observacoes: string;
}

interface DocumentoAnexo {
  id: string;
  tipoDocumento: string;
  chaveDocumento: string;
}

const CteBasicDataStep: React.FC<CteBasicDataStepProps> = ({ form, originalCte, onFieldChange, validationErrors = {} }) => {
  // Estado para armazenar erros de validação
  const [fieldErrors, setFieldErrors] = useState<{ [fieldPath: string]: string }>(validationErrors);

  // Função helper para verificar se um campo tem erro
  const hasFieldError = (fieldPath: string): boolean => {
    return fieldErrors[fieldPath] !== undefined;
  };

  // Função helper para obter a mensagem de erro de um campo
  const getFieldError = (fieldPath: string): string | undefined => {
    return fieldErrors[fieldPath];
  };

  // Sincronizar erros vindos do pai (CteWizard)
  useEffect(() => {
    setFieldErrors(validationErrors || {});
  }, [validationErrors]);

  // Estado local para controlar os valores dos inputs
  const [formValues, setFormValues] = useState(() => {
    const initialValues: { [key: string]: any } = {};
    
    // Preencher com valores do formulário ou dados originais
    const fields = [
      'numero', 'serie', 'dataEmissao', 'modal', 'tipoCte', 'modeloDocumento', 'chaveAcesso',
      'dataPrevistaEntrega', 'naturezaOperacao', 'cfop', 'tipoServico', 'observacoes',
      'pesoBruto', 'pesoLiquido', 'quantidadeVolumes', 'especieVolumes', 'valorCarga',
      'produtoPredominante', 'marcaVolumes', 'numeroVolumes', 'valorCargaAverbada',
      'emitenteNome', 'emitenteCnpj', 'emitenteIe', 'emitenteLogradouro', 'emitenteNumero',
      'emitenteBairro', 'emitenteMunicipio', 'emitenteUf', 'emitenteCep',
      'remetenteNome', 'remetenteCnpj', 'remetenteIe', 'remetenteLogradouro', 'remetenteNumero',
      'remetenteBairro', 'remetenteMunicipio', 'remetenteUf', 'remetenteCep',
      'destinatarioNome', 'destinatarioCnpj', 'destinatarioIe', 'destinatarioLogradouro', 'destinatarioNumero',
      'destinatarioBairro', 'destinatarioMunicipio', 'destinatarioUf', 'destinatarioCep'
    ];
    
    fields.forEach(field => {
      // Priorizar valores do formulário, depois dados originais
      const formValue = form.getFieldValue(field);
      const originalValue = originalCte?.[field];
      
      // Se o formulário tem valor (mesmo que vazio), usar ele; senão usar o original
      initialValues[field] = formValue !== undefined && formValue !== null 
        ? formValue 
        : originalValue || '';
    });
    
    return initialValues;
  });

  const [fluxos, setFluxos] = useState<FluxoTransporte[]>([
    {
      id: '1',
      pontoOrigem: form.getFieldValue('aeroportoOrigem') || '',
      pontoDestino: form.getFieldValue('aeroportoDestino') || '',
      observacoes: form.getFieldValue('observacoesFluxo') || ''
    }
  ]);

  const [documentos, setDocumentos] = useState<DocumentoAnexo[]>([
    {
      id: '1',
      tipoDocumento: form.getFieldValue('tipoDocumento') || '',
      chaveDocumento: form.getFieldValue('chaveDocumento') || ''
    }
  ]);

  // Sincronizar estado local com o formulário quando o componente for montado
  useEffect(() => {
    const fields = [
      'numero', 'serie', 'dataEmissao', 'modal', 'tipoCte', 'modeloDocumento', 'chaveAcesso',
      'dataPrevistaEntrega', 'naturezaOperacao', 'cfop', 'tipoServico', 'observacoes',
      'pesoBruto', 'pesoLiquido', 'quantidadeVolumes', 'especieVolumes', 'valorCarga',
      'produtoPredominante', 'marcaVolumes', 'numeroVolumes', 'valorCargaAverbada',
      'emitenteNome', 'emitenteCnpj', 'emitenteIe', 'emitenteLogradouro', 'emitenteNumero',
      'emitenteBairro', 'emitenteMunicipio', 'emitenteUf', 'emitenteCep',
      'remetenteNome', 'remetenteCnpj', 'remetenteIe', 'remetenteLogradouro', 'remetenteNumero',
      'remetenteBairro', 'remetenteMunicipio', 'remetenteUf', 'remetenteCep',
      'destinatarioNome', 'destinatarioCnpj', 'destinatarioIe', 'destinatarioLogradouro', 'destinatarioNumero',
      'destinatarioBairro', 'destinatarioMunicipio', 'destinatarioUf', 'destinatarioCep'
    ];
    
    const currentValues: { [key: string]: any } = {};
    fields.forEach(field => {
      // Priorizar valores do formulário, depois dados originais
      const formValue = form.getFieldValue(field);
      const originalValue = originalCte?.[field];
      
      // Se o formulário tem valor (mesmo que vazio), usar ele; senão usar o original
      currentValues[field] = formValue !== undefined && formValue !== null 
        ? formValue 
        : originalValue || '';
    });
    
    setFormValues(currentValues);
  }, [form, originalCte]);

  // Sincronizar erros de validação
  useEffect(() => {
    setFieldErrors(validationErrors);
  }, [validationErrors]);

  const handleFieldChange = (field: string, value: any) => {
    // Atualizar estado local
    setFormValues(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Atualizar formulário
    form.setFieldsValue({ [field]: value });
    
    // Limpar erro do campo quando editado
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    
    // Notificar componente pai
    if (onFieldChange) {
      onFieldChange(field, value);
    }
  };

  // Componente wrapper para inputs com validação
  const renderValidatedInput = (fieldPath: string, input: React.ReactNode) => {
    const hasError = hasFieldError(fieldPath);
    const errorMessage = getFieldError(fieldPath);
    
    return (
      <div>
        {input}
        {hasError && (
          <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
            {errorMessage}
          </div>
        )}
      </div>
    );
  };

  const addFluxo = () => {
    const newFluxo: FluxoTransporte = {
      id: Date.now().toString(),
      pontoOrigem: '',
      pontoDestino: '',
      observacoes: ''
    };
    setFluxos([...fluxos, newFluxo]);
  };

  const removeFluxo = (id: string) => {
    if (fluxos.length > 1) {
      setFluxos(fluxos.filter(fluxo => fluxo.id !== id));
    }
  };

  const updateFluxo = (id: string, field: keyof FluxoTransporte, value: string) => {
    setFluxos(fluxos.map(fluxo => 
      fluxo.id === id ? { ...fluxo, [field]: value } : fluxo
    ));
  };

  const addDocumento = () => {
    const newDocumento: DocumentoAnexo = {
      id: Date.now().toString(),
      tipoDocumento: '',
      chaveDocumento: ''
    };
    setDocumentos([...documentos, newDocumento]);
  };

  const removeDocumento = (id: string) => {
    if (documentos.length > 1) {
      setDocumentos(documentos.filter(doc => doc.id !== id));
    }
  };

  const updateDocumento = (id: string, field: keyof DocumentoAnexo, value: string) => {
    setDocumentos(documentos.map(doc => 
      doc.id === id ? { ...doc, [field]: value } : doc
    ));
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <FileTextOutlined style={{ color: '#1890ff' }} />
          Dados Básicos da CT-e
        </Title>
        <Text type="secondary">
          Configure as informações principais do documento de transporte
        </Text>
      </div>

      <Collapse 
        defaultActiveKey={['identificacao', 'operacao', 'carga', 'participantes']}
        size="large"
        style={{ marginBottom: '24px' }}
      >
        {/* Identificação - Sempre visível */}
        <Panel 
          header={
            <Space>
              <FileTextOutlined style={{ color: '#1890ff' }} />
              Identificação do Documento
            </Space>
          } 
          key="identificacao"
        >
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Text strong>Número CT-e</Text>
              <Input
                value={formValues.numero}
                onChange={(e) => handleFieldChange('numero', e.target.value)}
                placeholder="Número do CT-e"
              />
            </Col>
            <Col span={6}>
              <Text strong>Série</Text>
              <Input
                value={formValues.serie}
                onChange={(e) => handleFieldChange('serie', e.target.value)}
                placeholder="Série"
              />
            </Col>
            <Col span={6}>
              <Text strong>Data de Emissão</Text>
              <Input
                value={formValues.dataEmissao}
                onChange={(e) => handleFieldChange('dataEmissao', e.target.value)}
                placeholder="DD/MM/AAAA"
              />
            </Col>
            <Col span={6}>
              <Text strong>Modal</Text>
              <Select
                value={formValues.modal}
                onChange={(value) => handleFieldChange('modal', value)}
                placeholder="Selecione o modal"
                style={{ width: '100%' }}
              >
                <Option value="01">Rodoviário</Option>
                <Option value="02">Aéreo</Option>
                <Option value="03">Aquaviário</Option>
                <Option value="04">Ferroviário</Option>
                <Option value="05">Dutoviário</Option>
                <Option value="06">Multimodal</Option>
              </Select>
            </Col>
            <Col span={6}>
              <Text strong>Tipo CT-e</Text>
              <Select
                value={formValues.tipoCte}
                onChange={(value) => handleFieldChange('tipoCte', value)}
                placeholder="Tipo CT-e"
                style={{ width: '100%' }}
              >
                <Option value="0">Normal</Option>
                <Option value="1">Complementar</Option>
                <Option value="2">Anulação</Option>
                <Option value="3">Substituição</Option>
              </Select>
            </Col>
            <Col span={6}>
              <Text strong>Modelo Documento</Text>
              <Input
                value={formValues.modeloDocumento}
                onChange={(e) => handleFieldChange('modeloDocumento', e.target.value)}
                placeholder="Modelo"
              />
            </Col>
            <Col span={6}>
              <Text strong>Chave de Acesso</Text>
              <Input
                value={formValues.chaveAcesso}
                onChange={(e) => handleFieldChange('chaveAcesso', e.target.value)}
                placeholder="Chave de acesso"
              />
            </Col>
            <Col span={6}>
              <Text strong>Data Prevista Entrega</Text>
              <Input
                value={formValues.dataPrevistaEntrega}
                onChange={(e) => handleFieldChange('dataPrevistaEntrega', e.target.value)}
                placeholder="DD/MM/AAAA"
              />
            </Col>
          </Row>
        </Panel>

        {/* Operação - Sempre visível */}
        <Panel 
          header={
            <Space>
              <TruckOutlined style={{ color: '#52c41a' }} />
              Dados da Operação
            </Space>
          } 
          key="operacao"
        >
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Text strong>Natureza da Operação</Text>
              <Input
                value={formValues.naturezaOperacao}
                onChange={(e) => handleFieldChange('naturezaOperacao', e.target.value)}
                placeholder="Natureza da operação"
              />
            </Col>
            <Col span={8}>
              <Text strong>CFOP</Text>
              {renderValidatedInput('dadosBasicos.cfop', 
                <Input
                  value={formValues.cfop}
                  onChange={(e) => handleFieldChange('cfop', e.target.value)}
                  placeholder="CFOP"
                  status={hasFieldError('dadosBasicos.cfop') ? 'error' : ''}
                />
              )}
            </Col>
            <Col span={8}>
              <Text strong>Tipo de Serviço</Text>
              <Select
                value={formValues.tipoServico}
                onChange={(value) => handleFieldChange('tipoServico', value)}
                placeholder="Selecione o tipo"
                style={{ width: '100%' }}
              >
                <Option value="0">Normal</Option>
                <Option value="1">Subcontratação</Option>
                <Option value="2">Redespacho</Option>
                <Option value="3">Redespacho Intermediário</Option>
              </Select>
            </Col>
            <Col span={24}>
              <Text strong>Observações</Text>
              <TextArea
                value={formValues.observacoes}
                onChange={(e) => handleFieldChange('observacoes', e.target.value)}
                placeholder="Observações gerais"
                rows={3}
              />
            </Col>
          </Row>
        </Panel>

        {/* Carga - Sempre visível */}
        <Panel 
          header={
            <Space>
              <TruckOutlined style={{ color: '#fa8c16' }} />
              Dados da Carga
            </Space>
          } 
          key="carga"
        >
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Text strong>Peso Bruto (kg)</Text>
              <InputNumber
                value={formValues.pesoBruto}
                onChange={(value) => handleFieldChange('pesoBruto', value)}
                placeholder="0.00"
                style={{ width: '100%' }}
                precision={2}
              />
            </Col>
            <Col span={6}>
              <Text strong>Peso Líquido (kg)</Text>
              <InputNumber
                value={formValues.pesoLiquido}
                onChange={(value) => handleFieldChange('pesoLiquido', value)}
                placeholder="0.00"
                style={{ width: '100%' }}
                precision={2}
              />
            </Col>
            <Col span={6}>
              <Text strong>Quantidade de Volumes</Text>
              <InputNumber
                value={formValues.quantidadeVolumes}
                onChange={(value) => handleFieldChange('quantidadeVolumes', value)}
                placeholder="0"
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={6}>
              <Text strong>Espécie dos Volumes</Text>
              <Input
                value={formValues.especieVolumes}
                onChange={(e) => handleFieldChange('especieVolumes', e.target.value)}
                placeholder="Ex: Caixas, Pallets"
              />
            </Col>
            <Col span={6}>
              <Text strong>Valor da Carga</Text>
              <InputNumber
                value={formValues.valorCarga}
                onChange={(value) => handleFieldChange('valorCarga', value)}
                placeholder="0.00"
                style={{ width: '100%' }}
                precision={2}
                formatter={(value) => `R$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => Number(value?.replace(/R\$\s?|(,*)/g, '')) || 0}
              />
            </Col>
            <Col span={6}>
              <Text strong>Produto Predominante</Text>
              <Input
                value={formValues.produtoPredominante}
                onChange={(e) => handleFieldChange('produtoPredominante', e.target.value)}
                placeholder="Produto predominante"
              />
            </Col>
            <Col span={6}>
              <Text strong>Marca dos Volumes</Text>
              <Input
                value={formValues.marcaVolumes}
                onChange={(e) => handleFieldChange('marcaVolumes', e.target.value)}
                placeholder="Marca dos volumes"
              />
            </Col>
            <Col span={6}>
              <Text strong>Número dos Volumes</Text>
              <Input
                value={formValues.numeroVolumes}
                onChange={(e) => handleFieldChange('numeroVolumes', e.target.value)}
                placeholder="Número dos volumes"
              />
            </Col>
            <Col span={6}>
              <Text strong>Valor Carga Averbada</Text>
              <InputNumber
                value={formValues.valorCargaAverbada}
                onChange={(value) => handleFieldChange('valorCargaAverbada', value)}
                placeholder="0.00"
                style={{ width: '100%' }}
                precision={2}
                formatter={(value) => `R$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => Number(value?.replace(/R\$\s?|(,*)/g, '')) || 0}
              />
            </Col>
          </Row>
        </Panel>

        {/* Participantes - Sempre visível */}
        <Panel 
          header={
            <Space>
              <UserOutlined style={{ color: '#1890ff' }} />
              Participantes (Emitente, Remetente, Destinatário)
            </Space>
          } 
          key="participantes"
        >
          <Row gutter={[24, 24]}>
            {/* Emitente */}
            <Col span={24}>
              <Card 
                title={
                  <Space>
                    <BankOutlined style={{ color: '#1890ff' }} />
                    Emitente
                  </Space>
                }
                size="small"
                style={{ marginBottom: '16px' }}
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Nome/Razão Social</Text>
                    <Input
                      value={formValues.emitenteNome}
                      onChange={(e) => handleFieldChange('emitenteNome', e.target.value)}
                      placeholder="Nome ou razão social"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>CNPJ</Text>
                    <Input
                      value={formValues.emitenteCnpj}
                      onChange={(e) => handleFieldChange('emitenteCnpj', e.target.value)}
                      placeholder="00.000.000/0000-00"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Inscrição Estadual</Text>
                    <Input
                      value={formValues.emitenteIe}
                      onChange={(e) => handleFieldChange('emitenteIe', e.target.value)}
                      placeholder="Inscrição estadual"
                    />
                  </Col>
                  <Col span={16}>
                    <Text strong>Logradouro</Text>
                    <Input
                      value={formValues.emitenteLogradouro}
                      onChange={(e) => handleFieldChange('emitenteLogradouro', e.target.value)}
                      placeholder="Logradouro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Número</Text>
                    <Input
                      value={formValues.emitenteNumero}
                      onChange={(e) => handleFieldChange('emitenteNumero', e.target.value)}
                      placeholder="Número"
                    />
                  </Col>
                  <Col span={10}>
                    <Text strong>Bairro</Text>
                    <Input
                      value={formValues.emitenteBairro}
                      onChange={(e) => handleFieldChange('emitenteBairro', e.target.value)}
                      placeholder="Bairro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Município</Text>
                    <Input
                      value={formValues.emitenteMunicipio}
                      onChange={(e) => handleFieldChange('emitenteMunicipio', e.target.value)}
                      placeholder="Município"
                    />
                  </Col>
                  <Col span={2}>
                    <Text strong>UF</Text>
                    <Input
                      value={formValues.emitenteUf}
                      onChange={(e) => handleFieldChange('emitenteUf', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={4}>
                    <Text strong>CEP</Text>
                    <Input
                      value={formValues.emitenteCep}
                      onChange={(e) => handleFieldChange('emitenteCep', e.target.value)}
                      placeholder="00000-000"
                    />
                  </Col>
                </Row>
              </Card>
            </Col>

            {/* Remetente */}
            <Col span={24}>
              <Card 
                title={
                  <Space>
                    <UserOutlined style={{ color: '#52c41a' }} />
                    Remetente
                  </Space>
                }
                size="small"
                style={{ marginBottom: '16px' }}
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Nome/Razão Social</Text>
                    <Input
                      value={formValues.remetenteNome}
                      onChange={(e) => handleFieldChange('remetenteNome', e.target.value)}
                      placeholder="Nome ou razão social"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>CNPJ</Text>
                    <Input
                      value={formValues.remetenteCnpj}
                      onChange={(e) => handleFieldChange('remetenteCnpj', e.target.value)}
                      placeholder="00.000.000/0000-00"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Inscrição Estadual</Text>
                    <Input
                      value={formValues.remetenteIe}
                      onChange={(e) => handleFieldChange('remetenteIe', e.target.value)}
                      placeholder="Inscrição estadual"
                    />
                  </Col>
                  <Col span={16}>
                    <Text strong>Logradouro</Text>
                    <Input
                      value={formValues.remetenteLogradouro}
                      onChange={(e) => handleFieldChange('remetenteLogradouro', e.target.value)}
                      placeholder="Logradouro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Número</Text>
                    <Input
                      value={formValues.remetenteNumero}
                      onChange={(e) => handleFieldChange('remetenteNumero', e.target.value)}
                      placeholder="Número"
                    />
                  </Col>
                  <Col span={10}>
                    <Text strong>Bairro</Text>
                    <Input
                      value={formValues.remetenteBairro}
                      onChange={(e) => handleFieldChange('remetenteBairro', e.target.value)}
                      placeholder="Bairro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Município</Text>
                    <Input
                      value={formValues.remetenteMunicipio}
                      onChange={(e) => handleFieldChange('remetenteMunicipio', e.target.value)}
                      placeholder="Município"
                    />
                  </Col>
                  <Col span={2}>
                    <Text strong>UF</Text>
                    <Input
                      value={formValues.remetenteUf}
                      onChange={(e) => handleFieldChange('remetenteUf', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={4}>
                    <Text strong>CEP</Text>
                    <Input
                      value={formValues.remetenteCep}
                      onChange={(e) => handleFieldChange('remetenteCep', e.target.value)}
                      placeholder="00000-000"
                    />
                  </Col>
                </Row>
              </Card>
            </Col>

            {/* Destinatário */}
            <Col span={24}>
              <Card 
                title={
                  <Space>
                    <UserOutlined style={{ color: '#fa8c16' }} />
                    Destinatário
                  </Space>
                }
                size="small"
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Nome/Razão Social</Text>
                    <Input
                      value={formValues.destinatarioNome}
                      onChange={(e) => handleFieldChange('destinatarioNome', e.target.value)}
                      placeholder="Nome ou razão social"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>CNPJ</Text>
                    <Input
                      value={formValues.destinatarioCnpj}
                      onChange={(e) => handleFieldChange('destinatarioCnpj', e.target.value)}
                      placeholder="00.000.000/0000-00"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Inscrição Estadual</Text>
                    <Input
                      value={formValues.destinatarioIe}
                      onChange={(e) => handleFieldChange('destinatarioIe', e.target.value)}
                      placeholder="Inscrição estadual"
                    />
                  </Col>
                  <Col span={16}>
                    <Text strong>Logradouro</Text>
                    <Input
                      value={formValues.destinatarioLogradouro}
                      onChange={(e) => handleFieldChange('destinatarioLogradouro', e.target.value)}
                      placeholder="Logradouro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Número</Text>
                    <Input
                      value={formValues.destinatarioNumero}
                      onChange={(e) => handleFieldChange('destinatarioNumero', e.target.value)}
                      placeholder="Número"
                    />
                  </Col>
                  <Col span={10}>
                    <Text strong>Bairro</Text>
                    <Input
                      value={formValues.destinatarioBairro}
                      onChange={(e) => handleFieldChange('destinatarioBairro', e.target.value)}
                      placeholder="Bairro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Município</Text>
                    <Input
                      value={formValues.destinatarioMunicipio}
                      onChange={(e) => handleFieldChange('destinatarioMunicipio', e.target.value)}
                      placeholder="Município"
                    />
                  </Col>
                  <Col span={2}>
                    <Text strong>UF</Text>
                    <Input
                      value={formValues.destinatarioUf}
                      onChange={(e) => handleFieldChange('destinatarioUf', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={4}>
                    <Text strong>CEP</Text>
                    <Input
                      value={formValues.destinatarioCep}
                      onChange={(e) => handleFieldChange('destinatarioCep', e.target.value)}
                      placeholder="00000-000"
                    />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Panel>

        {/* Rota de Transporte - Colapsado */}
        <Panel 
          header={
            <Space>
              <EnvironmentOutlined style={{ color: '#722ed1' }} />
              Rota de Transporte
            </Space>
          } 
          key="rota"
        >
          <Row gutter={[24, 24]}>
            {/* Origem */}
            <Col span={24}>
              <Card title="Origem" size="small" style={{ marginBottom: '16px' }}>
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Município de Origem</Text>
                    <Input
                      value={formValues.nomeMunicipioOrigem}
                      onChange={(e) => handleFieldChange('nomeMunicipioOrigem', e.target.value)}
                      placeholder="Município de origem"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>UF Origem</Text>
                    <Input
                      value={formValues.ufOrigem}
                      onChange={(e) => handleFieldChange('ufOrigem', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Código Município Origem</Text>
                    <Input
                      value={formValues.codigoMunicipioOrigem}
                      onChange={(e) => handleFieldChange('codigoMunicipioOrigem', e.target.value)}
                      placeholder="Código do município"
                    />
                  </Col>
                  <Col span={24}>
                    <Divider orientation="left" plain>Local de Coleta</Divider>
                  </Col>
                  <Col span={24}>
                    <Text strong>Município de Coleta</Text>
                    <Input
                      value={formValues.nomeMunicipioColeta}
                      onChange={(e) => handleFieldChange('nomeMunicipioColeta', e.target.value)}
                      placeholder="Município de coleta"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>UF Coleta</Text>
                    <Input
                      value={formValues.ufColeta}
                      onChange={(e) => handleFieldChange('ufColeta', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Código Município Coleta</Text>
                    <Input
                      value={formValues.codigoMunicipioColeta}
                      onChange={(e) => handleFieldChange('codigoMunicipioColeta', e.target.value)}
                      placeholder="Código do município"
                    />
                  </Col>
                  <Col span={16}>
                    <Text strong>Logradouro de Coleta</Text>
                    <Input
                      value={formValues.logradouroColeta}
                      onChange={(e) => handleFieldChange('logradouroColeta', e.target.value)}
                      placeholder="Logradouro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Número de Coleta</Text>
                    <Input
                      value={formValues.numeroColeta}
                      onChange={(e) => handleFieldChange('numeroColeta', e.target.value)}
                      placeholder="Número"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Bairro de Coleta</Text>
                    <Input
                      value={formValues.bairroColeta}
                      onChange={(e) => handleFieldChange('bairroColeta', e.target.value)}
                      placeholder="Bairro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>CEP de Coleta</Text>
                    <Input
                      value={formValues.cepColeta}
                      onChange={(e) => handleFieldChange('cepColeta', e.target.value)}
                      placeholder="00000-000"
                    />
                  </Col>
                  <Col span={4}>
                    <Text strong>Complemento</Text>
                    <Input
                      value={formValues.complementoColeta}
                      onChange={(e) => handleFieldChange('complementoColeta', e.target.value)}
                      placeholder="Complemento"
                    />
                  </Col>
                </Row>
              </Card>
            </Col>

            {/* Destino */}
            <Col span={24}>
              <Card title="Destino" size="small">
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Text strong>Município de Destino</Text>
                    <Input
                      value={formValues.nomeMunicipioDestino}
                      onChange={(e) => handleFieldChange('nomeMunicipioDestino', e.target.value)}
                      placeholder="Município de destino"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>UF Destino</Text>
                    <Input
                      value={formValues.ufDestino}
                      onChange={(e) => handleFieldChange('ufDestino', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Código Município Destino</Text>
                    <Input
                      value={formValues.codigoMunicipioDestino}
                      onChange={(e) => handleFieldChange('codigoMunicipioDestino', e.target.value)}
                      placeholder="Código do município"
                    />
                  </Col>
                  <Col span={24}>
                    <Divider orientation="left" plain>Local de Entrega</Divider>
                  </Col>
                  <Col span={24}>
                    <Text strong>Município de Entrega</Text>
                    <Input
                      value={formValues.nomeMunicipioEntrega}
                      onChange={(e) => handleFieldChange('nomeMunicipioEntrega', e.target.value)}
                      placeholder="Município de entrega"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>UF Entrega</Text>
                    <Input
                      value={formValues.ufEntrega}
                      onChange={(e) => handleFieldChange('ufEntrega', e.target.value)}
                      placeholder="UF"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Código Município Entrega</Text>
                    <Input
                      value={formValues.codigoMunicipioEntrega}
                      onChange={(e) => handleFieldChange('codigoMunicipioEntrega', e.target.value)}
                      placeholder="Código do município"
                    />
                  </Col>
                  <Col span={16}>
                    <Text strong>Logradouro de Entrega</Text>
                    <Input
                      value={formValues.logradouroEntrega}
                      onChange={(e) => handleFieldChange('logradouroEntrega', e.target.value)}
                      placeholder="Logradouro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>Número de Entrega</Text>
                    <Input
                      value={formValues.numeroEntrega}
                      onChange={(e) => handleFieldChange('numeroEntrega', e.target.value)}
                      placeholder="Número"
                    />
                  </Col>
                  <Col span={12}>
                    <Text strong>Bairro de Entrega</Text>
                    <Input
                      value={formValues.bairroEntrega}
                      onChange={(e) => handleFieldChange('bairroEntrega', e.target.value)}
                      placeholder="Bairro"
                    />
                  </Col>
                  <Col span={8}>
                    <Text strong>CEP de Entrega</Text>
                    <Input
                      value={formValues.cepEntrega}
                      onChange={(e) => handleFieldChange('cepEntrega', e.target.value)}
                      placeholder="00000-000"
                    />
                  </Col>
                  <Col span={4}>
                    <Text strong>Complemento</Text>
                    <Input
                      value={formValues.complementoEntrega}
                      onChange={(e) => handleFieldChange('complementoEntrega', e.target.value)}
                      placeholder="Complemento"
                    />
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </Panel>

        {/* Fluxos - Colapsado */}
        <Panel 
          header={
            <Space>
              <TruckOutlined style={{ color: '#13c2c2' }} />
              Fluxos de Transporte
            </Space>
          } 
          key="fluxos"
        >
          <Text type="secondary">Dados dos fluxos de transporte para todos os modais (aéreo, rodoviário, aquaviário, ferroviário)</Text>
          <Divider />
          
          <div style={{ marginBottom: '16px' }}>
            <Button 
              type="dashed" 
              onClick={addFluxo}
              icon={<PlusOutlined />}
              style={{ width: '100%' }}
            >
              Adicionar Fluxo
            </Button>
          </div>

          <Table
            dataSource={fluxos}
            pagination={false}
            size="small"
            columns={[
              {
                title: 'Ponto de Origem',
                dataIndex: 'pontoOrigem',
                key: 'pontoOrigem',
                render: (text, record) => (
                  <Input
                    value={text}
                    onChange={(e) => updateFluxo(record.id, 'pontoOrigem', e.target.value)}
                    placeholder="Aeroporto, terminal, porto, estação"
                  />
                ),
              },
              {
                title: 'Ponto de Destino',
                dataIndex: 'pontoDestino',
                key: 'pontoDestino',
                render: (text, record) => (
                  <Input
                    value={text}
                    onChange={(e) => updateFluxo(record.id, 'pontoDestino', e.target.value)}
                    placeholder="Aeroporto, terminal, porto, estação"
                  />
                ),
              },
              {
                title: 'Observações',
                dataIndex: 'observacoes',
                key: 'observacoes',
                render: (text, record) => (
                  <Input
                    value={text}
                    onChange={(e) => updateFluxo(record.id, 'observacoes', e.target.value)}
                    placeholder="Detalhes do fluxo"
                  />
                ),
              },
              {
                title: 'Ações',
                key: 'actions',
                width: 80,
                render: (_, record) => (
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeFluxo(record.id)}
                    disabled={fluxos.length === 1}
                  />
                ),
              },
            ]}
          />
        </Panel>

        {/* Documentos Anexos - Colapsado */}
        <Panel 
          header={
            <Space>
              <FileOutlined style={{ color: '#eb2f96' }} />
              Documentos Anexos
            </Space>
          } 
          key="documentos"
        >
          <Text type="secondary">Documentos fiscais anexos (NFe, etc.)</Text>
          <Divider />
          
          <div style={{ marginBottom: '16px' }}>
            <Button 
              type="dashed" 
              onClick={addDocumento}
              icon={<PlusOutlined />}
              style={{ width: '100%' }}
            >
              Adicionar Documento
            </Button>
          </div>

          <Table
            dataSource={documentos}
            pagination={false}
            size="small"
            columns={[
              {
                title: 'Tipo Documento',
                dataIndex: 'tipoDocumento',
                key: 'tipoDocumento',
                width: 200,
                render: (text, record) => (
                  <Input
                    value={text}
                    onChange={(e) => updateDocumento(record.id, 'tipoDocumento', e.target.value)}
                    placeholder="Ex: NFe, CT-e, MDFe"
                  />
                ),
              },
              {
                title: 'Chave Documento',
                dataIndex: 'chaveDocumento',
                key: 'chaveDocumento',
                render: (text, record) => (
                  <Input
                    value={text}
                    onChange={(e) => updateDocumento(record.id, 'chaveDocumento', e.target.value)}
                    placeholder="Chave do documento fiscal (44 caracteres)"
                  />
                ),
              },
              {
                title: 'Ações',
                key: 'actions',
                width: 80,
                render: (_, record) => (
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => removeDocumento(record.id)}
                    disabled={documentos.length === 1}
                  />
                ),
              },
            ]}
          />
        </Panel>

      </Collapse>
    </div>
  );
};

export default CteBasicDataStep;

