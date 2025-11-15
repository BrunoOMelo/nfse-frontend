import React from 'react';
import { Card, Col, Row, Typography, Input, InputNumber, Badge, Space, Divider, Form, Descriptions } from 'antd';
import { CheckCircleOutlined, ExclamationCircleOutlined, EditOutlined, LockOutlined, UserOutlined, DollarOutlined, FileTextOutlined, TruckOutlined, InfoCircleOutlined, BankOutlined, GlobalOutlined, SettingOutlined, FileProtectOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface CteData {
  idCte: string
  numeroCte: number
  serieCte: string
  dataEmissaoCte: string
  chaveAcessoCte: string
  codigoMunicipioEnvio: string
  tipoServico: string
  modal: string
  modeloDocumento: string
  tipoCte: string
  naturezaOperacao: string
  cfop: string
  valorTotal: number
  valorReceber: number
  valorImposto: number
  pesoBruto: number
  pesoLiquido: number
  quantidadeVolumes: number
  especieVolumes: string
  marcaVolumes: string
  numeroVolumes: string
  valorCarga: number
  observacoes: string
  codigoMunicipioOrigem: string
  nomeMunicipioOrigem: string
  ufOrigem: string
  codigoMunicipioDestino: string
  nomeMunicipioDestino: string
  ufDestino: string
  codigoMunicipioColeta: string
  nomeMunicipioColeta: string
  ufColeta: string
  cepColeta: string
  logradouroColeta: string
  numeroColeta: string
  complementoColeta: string
  bairroColeta: string
  codigoMunicipioEntrega: string
  nomeMunicipioEntrega: string
  ufEntrega: string
  cepEntrega: string
  logradouroEntrega: string
  numeroEntrega: string
  complementoEntrega: string
  bairroEntrega: string
  dataEntregaPrevista: string
  horaEntregaPrevista: string
  codigoMunicipioRedespacho: string
  nomeMunicipioRedespacho: string
  ufRedespacho: string
  percurso?: Array<{
    idPercurso: string
    idCte: string
    sequencia: number
    codigoMunicipio: string
    nomeMunicipio: string
    uf: string
    tipoOperacao: string
    observacoes: string
  }>
}

interface CteComparisonProps {
  originalCte: CteData
  newCte: CteData
  comprehensiveData?: any
  onFieldChange?: (field: string, value: any) => void
}

const CteComparisonSimple: React.FC<CteComparisonProps> = ({ originalCte, newCte, comprehensiveData, onFieldChange }) => {
  
  const compareField = (field: string, original: any, newValue: any) => {
    const isEqual = original === newValue
    return {
      isEqual,
      hasChanged: !isEqual && newValue !== undefined && newValue !== null && newValue !== ''
    }
  }

  const formatCurrency = (value: number) => {
    if (!value) return '-'
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatAnyValue = (value: unknown): string | number => {
    if (Array.isArray(value)) {
      return JSON.stringify(value)
    }
    if (value && typeof value === 'object') {
      return JSON.stringify(value)
    }
    if (value === undefined || value === null || value === '') {
      return '-'
    }
    return value as string | number
  }

  const renderAddress = (address: any, title: string) => {
    if (!address) return null
    
    return (
      <Card size="small" style={{ marginBottom: 16 }}>
        <Title level={5} style={{ marginBottom: 12 }}>{title}</Title>
        <Descriptions size="small" column={2}>
          <Descriptions.Item label="Nome">{address.nomeRazaoSocial || '-'}</Descriptions.Item>
          <Descriptions.Item label="CNPJ">{address.cnpj || '-'}</Descriptions.Item>
          <Descriptions.Item label="IE">{address.ie || '-'}</Descriptions.Item>
          <Descriptions.Item label="Telefone">{address.telefone || '-'}</Descriptions.Item>
          <Descriptions.Item label="Email">{address.email || '-'}</Descriptions.Item>
          <Descriptions.Item label="Logradouro">{address.logradouro || '-'}</Descriptions.Item>
          <Descriptions.Item label="Número">{address.numero || '-'}</Descriptions.Item>
          <Descriptions.Item label="Bairro">{address.bairro || '-'}</Descriptions.Item>
          <Descriptions.Item label="Município">{address.nomeMunicipio || '-'}</Descriptions.Item>
          <Descriptions.Item label="UF">{address.uf || '-'}</Descriptions.Item>
          <Descriptions.Item label="CEP">{address.cep || '-'}</Descriptions.Item>
          <Descriptions.Item label="País">{address.pais || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
    )
  }

  const renderFormField = (field: string, label: string, value: any, type: 'text' | 'number' | 'textarea' = 'text', disabled: boolean = false) => {
    const inputProps = {
      value: value || '',
      disabled: disabled,
      style: disabled ? {
        backgroundColor: '#f0f0f0',
        borderColor: '#d9d9d9',
        color: '#595959',
        fontStyle: 'italic'
      } : {
        backgroundColor: '#ffffff',
        borderColor: '#d9d9d9'
      }
    }

    const handleChange = (e: any) => {
      if (onFieldChange && !disabled) {
        const newValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value
        onFieldChange(field, newValue)
      }
    }

    switch (type) {
      case 'number':
        return (
          <InputNumber
            {...inputProps}
            onChange={handleChange}
            style={{ width: '100%' }}
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '')) || 0}
          />
        )
      case 'textarea':
        return (
          <Input.TextArea
            {...inputProps}
            onChange={handleChange}
            rows={3}
          />
        )
      default:
        return (
          <Input
            {...inputProps}
            onChange={handleChange}
          />
        )
    }
  }

  const renderSection = (title: string, fields: Array<{field: string, label: string, type?: 'text' | 'number' | 'textarea'}>, data: CteData, disabled: boolean = false) => {
    return (
      <div style={{ marginBottom: '24px' }}>
        <Title level={5} style={{ marginBottom: '16px', color: disabled ? '#8c8c8c' : '#262626' }}>
          {title}
        </Title>
        <Row gutter={[16, 8]}>
          {fields.map(({ field, label, type = 'text' }) => {
            const originalValue = originalCte[field as keyof CteData]
            const newValue = data[field as keyof CteData]
            const comparison = compareField(field, originalValue, newValue)
            
            return (
              <Col span={12} key={field}>
                <Form.Item label={label} style={{ marginBottom: '8px' }}>
                  {renderFormField(field, label, newValue, type, disabled)}
                  {!disabled && comparison.hasChanged && (
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#ff4d4f', 
                      marginTop: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <ExclamationCircleOutlined />
                      Alterado de: {formatAnyValue(originalValue)}
                    </div>
                  )}
                </Form.Item>
              </Col>
            )
          })}
        </Row>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', overflowX: 'hidden' }}>
      <Title level={3} style={{ marginBottom: '24px', textAlign: 'center' }}>
        Comparação de CT-e
      </Title>
      
      <Row gutter={[24, 24]} style={{ margin: 0 }}>
        {/* CT-e Original */}
        <Col span={12} style={{ paddingLeft: 0, paddingRight: 8 }}>
          <Card
            title={
              <Space>
                <LockOutlined style={{ color: '#1890ff' }} />
                <Text strong style={{ color: '#1890ff' }}>ORIGINAL</Text>
                <Badge count="Original" style={{ backgroundColor: '#1890ff' }} />
              </Space>
            }
            style={{
              backgroundColor: '#e6f7ff',
              borderColor: '#1890ff',
              borderWidth: '2px'
            }}
            headStyle={{
              backgroundColor: '#e6f7ff',
              borderBottom: '2px solid #1890ff'
            }}
          >
            <Form layout="vertical">
              {renderSection('Informações Básicas', [
                { field: 'numeroCte', label: 'Número CT-e', type: 'number' },
                { field: 'serieCte', label: 'Série' },
                { field: 'dataEmissaoCte', label: 'Data Emissão' },
                { field: 'chaveAcessoCte', label: 'Chave de Acesso' },
                { field: 'tipoServico', label: 'Tipo Serviço' },
                { field: 'modal', label: 'Modal' },
                { field: 'tipoCte', label: 'Tipo CT-e' },
                { field: 'naturezaOperacao', label: 'Natureza Operação' },
                { field: 'cfop', label: 'CFOP' }
              ], originalCte, true)}

              {renderSection('Valores', [
                { field: 'valorTotal', label: 'Valor Total', type: 'number' },
                { field: 'valorReceber', label: 'Valor a Receber', type: 'number' },
                { field: 'valorImposto', label: 'Valor Imposto', type: 'number' },
                { field: 'valorCarga', label: 'Valor Carga', type: 'number' }
              ], originalCte, true)}

              {renderSection('Carga', [
                { field: 'pesoBruto', label: 'Peso Bruto (kg)', type: 'number' },
                { field: 'pesoLiquido', label: 'Peso Líquido (kg)', type: 'number' },
                { field: 'quantidadeVolumes', label: 'Quantidade Volumes', type: 'number' },
                { field: 'especieVolumes', label: 'Espécie Volumes' },
                { field: 'marcaVolumes', label: 'Marca Volumes' }
              ], originalCte, true)}

              {renderSection('Origem', [
                { field: 'codigoMunicipioOrigem', label: 'Código Município' },
                { field: 'nomeMunicipioOrigem', label: 'Nome Município' },
                { field: 'ufOrigem', label: 'UF' }
              ], originalCte, true)}

              {renderSection('Destino', [
                { field: 'codigoMunicipioDestino', label: 'Código Município' },
                { field: 'nomeMunicipioDestino', label: 'Nome Município' },
                { field: 'ufDestino', label: 'UF' }
              ], originalCte, true)}

              {renderSection('Coleta', [
                { field: 'codigoMunicipioColeta', label: 'Código Município' },
                { field: 'nomeMunicipioColeta', label: 'Nome Município' },
                { field: 'ufColeta', label: 'UF' },
                { field: 'cepColeta', label: 'CEP' },
                { field: 'logradouroColeta', label: 'Logradouro' },
                { field: 'numeroColeta', label: 'Número' },
                { field: 'complementoColeta', label: 'Complemento' },
                { field: 'bairroColeta', label: 'Bairro' }
              ], originalCte, true)}

              {renderSection('Entrega', [
                { field: 'codigoMunicipioEntrega', label: 'Código Município' },
                { field: 'nomeMunicipioEntrega', label: 'Nome Município' },
                { field: 'ufEntrega', label: 'UF' },
                { field: 'cepEntrega', label: 'CEP' },
                { field: 'logradouroEntrega', label: 'Logradouro' },
                { field: 'numeroEntrega', label: 'Número' },
                { field: 'complementoEntrega', label: 'Complemento' },
                { field: 'bairroEntrega', label: 'Bairro' },
                { field: 'dataEntregaPrevista', label: 'Data Prevista' },
                { field: 'horaEntregaPrevista', label: 'Hora Prevista' }
              ], originalCte, true)}

              {renderSection('Redespacho', [
                { field: 'codigoMunicipioRedespacho', label: 'Código Município' },
                { field: 'nomeMunicipioRedespacho', label: 'Nome Município' },
                { field: 'ufRedespacho', label: 'UF' }
              ], originalCte, true)}

              {renderSection('Observações', [
                { field: 'observacoes', label: 'Observações', type: 'textarea' }
              ], originalCte, true)}
            </Form>
          </Card>
        </Col>

        {/* CT-e Editável */}
        <Col span={12} style={{ paddingLeft: 8, paddingRight: 0 }}>
          <Card
            title={
              <Space>
                <EditOutlined style={{ color: '#52c41a' }} />
                <Text strong style={{ color: '#52c41a' }}>EDITÁVEL</Text>
                <Badge count="Nova" style={{ backgroundColor: '#52c41a' }} />
              </Space>
            }
            style={{
              backgroundColor: '#f6ffed',
              borderColor: '#52c41a',
              borderWidth: '2px'
            }}
            headStyle={{
              backgroundColor: '#f6ffed',
              borderBottom: '2px solid #52c41a'
            }}
          >
            <Form layout="vertical">
              {renderSection('Informações Básicas', [
                { field: 'numeroCte', label: 'Número CT-e', type: 'number' },
                { field: 'serieCte', label: 'Série' },
                { field: 'dataEmissaoCte', label: 'Data Emissão' },
                { field: 'chaveAcessoCte', label: 'Chave de Acesso' },
                { field: 'tipoServico', label: 'Tipo Serviço' },
                { field: 'modal', label: 'Modal' },
                { field: 'tipoCte', label: 'Tipo CT-e' },
                { field: 'naturezaOperacao', label: 'Natureza Operação' },
                { field: 'cfop', label: 'CFOP' }
              ], newCte, false)}

              {renderSection('Valores', [
                { field: 'valorTotal', label: 'Valor Total', type: 'number' },
                { field: 'valorReceber', label: 'Valor a Receber', type: 'number' },
                { field: 'valorImposto', label: 'Valor Imposto', type: 'number' },
                { field: 'valorCarga', label: 'Valor Carga', type: 'number' }
              ], newCte, false)}

              {renderSection('Carga', [
                { field: 'pesoBruto', label: 'Peso Bruto (kg)', type: 'number' },
                { field: 'pesoLiquido', label: 'Peso Líquido (kg)', type: 'number' },
                { field: 'quantidadeVolumes', label: 'Quantidade Volumes', type: 'number' },
                { field: 'especieVolumes', label: 'Espécie Volumes' },
                { field: 'marcaVolumes', label: 'Marca Volumes' }
              ], newCte, false)}

              {renderSection('Origem', [
                { field: 'codigoMunicipioOrigem', label: 'Código Município' },
                { field: 'nomeMunicipioOrigem', label: 'Nome Município' },
                { field: 'ufOrigem', label: 'UF' }
              ], newCte, false)}

              {renderSection('Destino', [
                { field: 'codigoMunicipioDestino', label: 'Código Município' },
                { field: 'nomeMunicipioDestino', label: 'Nome Município' },
                { field: 'ufDestino', label: 'UF' }
              ], newCte, false)}

              {renderSection('Coleta', [
                { field: 'codigoMunicipioColeta', label: 'Código Município' },
                { field: 'nomeMunicipioColeta', label: 'Nome Município' },
                { field: 'ufColeta', label: 'UF' },
                { field: 'cepColeta', label: 'CEP' },
                { field: 'logradouroColeta', label: 'Logradouro' },
                { field: 'numeroColeta', label: 'Número' },
                { field: 'complementoColeta', label: 'Complemento' },
                { field: 'bairroColeta', label: 'Bairro' }
              ], newCte, false)}

              {renderSection('Entrega', [
                { field: 'codigoMunicipioEntrega', label: 'Código Município' },
                { field: 'nomeMunicipioEntrega', label: 'Nome Município' },
                { field: 'ufEntrega', label: 'UF' },
                { field: 'cepEntrega', label: 'CEP' },
                { field: 'logradouroEntrega', label: 'Logradouro' },
                { field: 'numeroEntrega', label: 'Número' },
                { field: 'complementoEntrega', label: 'Complemento' },
                { field: 'bairroEntrega', label: 'Bairro' },
                { field: 'dataEntregaPrevista', label: 'Data Prevista' },
                { field: 'horaEntregaPrevista', label: 'Hora Prevista' }
              ], newCte, false)}

              {renderSection('Redespacho', [
                { field: 'codigoMunicipioRedespacho', label: 'Código Município' },
                { field: 'nomeMunicipioRedespacho', label: 'Nome Município' },
                { field: 'ufRedespacho', label: 'UF' }
              ], newCte, false)}

              {renderSection('Observações', [
                { field: 'observacoes', label: 'Observações', type: 'textarea' }
              ], newCte, false)}
            </Form>
          </Card>
        </Col>
      </Row>

      {/* Dados Completos Simplificados */}
      {comprehensiveData && (
        <div style={{ marginTop: '24px' }}>
          <Title level={4} style={{ marginBottom: '16px', textAlign: 'center' }}>
            Dados Completos da CT-e
          </Title>
          
          <Row gutter={[16, 16]}>
            {/* Identificação */}
            {comprehensiveData.identificacao && (
              <Col span={24}>
                <Card size="small">
                  <Title level={5}>
                    <InfoCircleOutlined style={{ marginRight: 8 }} />
                    Identificação
                  </Title>
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="Código UF">{comprehensiveData.identificacao.codigoUf || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Código CT-e">{comprehensiveData.identificacao.codigoCte || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tipo Impressão">{comprehensiveData.identificacao.tipoImpressao || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tipo Emissão">{comprehensiveData.identificacao.tipoEmissao || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Código Verificador">{comprehensiveData.identificacao.codigoVerificador || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Ambiente SEFAZ">{comprehensiveData.identificacao.ambienteSefaz || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            )}

            {/* Emitente */}
            {comprehensiveData.emitente && (
              <Col span={24}>
                <Card size="small">
                  <Title level={5}>
                    <BankOutlined style={{ marginRight: 8 }} />
                    Emitente
                  </Title>
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="CNPJ">{comprehensiveData.emitente.cnpjEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="IE">{comprehensiveData.emitente.ieEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Nome">{comprehensiveData.emitente.nomeEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Fantasia">{comprehensiveData.emitente.fantasiaEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="CRT">{comprehensiveData.emitente.crtEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Logradouro">{comprehensiveData.emitente.logradouroEmitente || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            )}

            {/* Participantes */}
            <Col span={24}>
              <Card size="small">
                <Title level={5}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Participantes
                </Title>
                <Row gutter={[16, 16]}>
                  {comprehensiveData.remetente && (
                    <Col span={12}>
                      {renderAddress(comprehensiveData.remetente, "Remetente")}
                    </Col>
                  )}
                  {comprehensiveData.destinatario && (
                    <Col span={12}>
                      {renderAddress(comprehensiveData.destinatario, "Destinatário")}
                    </Col>
                  )}
                  {comprehensiveData.expedidor && (
                    <Col span={12}>
                      {renderAddress(comprehensiveData.expedidor, "Expedidor")}
                    </Col>
                  )}
                  {comprehensiveData.recebedor && (
                    <Col span={12}>
                      {renderAddress(comprehensiveData.recebedor, "Recebedor")}
                    </Col>
                  )}
                </Row>
              </Card>
            </Col>

            {/* Valores */}
            <Col span={24}>
              <Card size="small">
                <Title level={5}>
                  <DollarOutlined style={{ marginRight: 8 }} />
                  Valores e Prestação
                </Title>
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card size="small">
                      <Title level={5}>Prestação</Title>
                      <Descriptions size="small" column={1}>
                        <Descriptions.Item label="Valor Total">{formatCurrency(comprehensiveData.prestacao?.valorTotalPrestacao)}</Descriptions.Item>
                        <Descriptions.Item label="Valor a Receber">{formatCurrency(comprehensiveData.prestacao?.valorReceber)}</Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                  <Col span={12}>
                    <Card size="small">
                      <Title level={5}>Impostos</Title>
                      <Descriptions size="small" column={1}>
                        <Descriptions.Item label="Base ICMS">{formatCurrency(comprehensiveData.impostos?.valorBaseIcms)}</Descriptions.Item>
                        <Descriptions.Item label="Alíquota ICMS">{comprehensiveData.impostos?.aliquotaIcms ? `${comprehensiveData.impostos.aliquotaIcms}%` : '-'}</Descriptions.Item>
                        <Descriptions.Item label="Valor ICMS">{formatCurrency(comprehensiveData.impostos?.valorIcms)}</Descriptions.Item>
                        <Descriptions.Item label="Total Tributos">{formatCurrency(comprehensiveData.impostos?.valorTotalTributos)}</Descriptions.Item>
                      </Descriptions>
                    </Card>
                  </Col>
                </Row>
              </Card>
            </Col>
          </Row>
        </div>
      )}
    </div>
  )
}

export default CteComparisonSimple



