import React from 'react';
import { Card, Col, Row, Typography, Input, InputNumber, Badge, Space, Divider, Form, Collapse, Descriptions } from 'antd';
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
  dataPrevistaEntrega: string
  dataEntrega: string
  tipoDocumentoAnterior: string
  numeroDocumentoAnterior: number
  serieDocumentoAnterior: string
  subserieDocumentoAnterior: string
  valorDocumentoAnterior: number
  dataEmissaoDocumentoAnterior: string
  
  // Dados de Origem
  codigoMunicipioOrigem: string
  nomeMunicipioOrigem: string
  ufOrigem: string
  
  // Dados de Destino
  codigoMunicipioDestino: string
  nomeMunicipioDestino: string
  ufDestino: string
  
  // Dados de Coleta
  codigoMunicipioColeta: string
  nomeMunicipioColeta: string
  ufColeta: string
  cepColeta: string
  logradouroColeta: string
  numeroColeta: string
  complementoColeta: string
  bairroColeta: string
  
  // Dados de Entrega
  codigoMunicipioEntrega: string
  nomeMunicipioEntrega: string
  ufEntrega: string
  cepEntrega: string
  logradouroEntrega: string
  numeroEntrega: string
  complementoEntrega: string
  bairroEntrega: string
  dataEntregaPrevista: string
  dataEntregaRealizada: string
  horaEntregaPrevista: string
  horaEntregaRealizada: string
  
  // Dados de Redespacho
  codigoMunicipioRedespacho: string
  nomeMunicipioRedespacho: string
  ufRedespacho: string
  
  // Percurso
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

const CteComparison: React.FC<CteComparisonProps> = ({ originalCte, newCte, comprehensiveData, onFieldChange }) => {
  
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

    return (
      <Form.Item
        key={field}
        label={label}
        style={{ marginBottom: '16px' }}
      >
        {type === 'textarea' ? (
          <Input.TextArea
            {...inputProps}
            rows={2}
            placeholder={disabled ? '' : `Edite ${label.toLowerCase()}...`}
          />
        ) : type === 'number' ? (
          <InputNumber
            {...inputProps}
            style={{ width: '100%', ...inputProps.style }}
            placeholder={disabled ? '' : `Edite ${label.toLowerCase()}...`}
            formatter={(value) => value ? value.toString() : ''}
          />
        ) : (
          <Input
            {...inputProps}
            placeholder={disabled ? '' : `Edite ${label.toLowerCase()}...`}
          />
        )}
      </Form.Item>
    )
  }

  const renderSection = (title: string, fields: Array<{field: string, label: string, type?: 'text' | 'number' | 'textarea'}>, cteData: CteData, disabled: boolean = false) => (
    <div style={{ marginBottom: '24px' }}>
      <Title level={5} style={{ 
        color: '#262626', 
        marginBottom: '12px',
        paddingBottom: '8px',
        borderBottom: '1px solid #f0f0f0',
        fontSize: '16px'
      }}>
        {title}
      </Title>
      <Form layout="vertical" size="small">
        {fields.map(({ field, label, type = 'text' }) => (
          renderFormField(field, label, cteData[field as keyof CteData], type, disabled)
        ))}
      </Form>
    </div>
  )

  if (!originalCte) {
    return (
      <Card>
        <Text>Nenhum CT-e original para comparar.</Text>
      </Card>
    )
  }

  return (
    <div style={{ maxHeight: '70vh', overflowY: 'auto', overflowX: 'hidden' }}>
      <Row gutter={[16, 16]} style={{ margin: 0 }}>
        {/* Card Original - Azul */}
        <Col span={12} style={{ paddingLeft: 0, paddingRight: 8 }}>
          <Card 
            title={
              <Space>
                <Badge 
                  count="ORIGINAL" 
                  style={{ 
                    backgroundColor: '#1890ff', 
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }} 
                />
                <Text strong style={{ color: '#1890ff', fontSize: '18px' }}>CT-e Importada</Text>
                <LockOutlined style={{ color: '#1890ff', fontSize: '14px' }} />
              </Space>
            }
            style={{ 
              border: '2px solid #1890ff',
              borderRadius: '8px',
              height: '100%',
              width: '100%'
            }}
            headStyle={{ 
              backgroundColor: '#e6f7ff', 
              borderBottom: '2px solid #1890ff',
              padding: '16px'
            }}
            bodyStyle={{ 
              backgroundColor: '#fafafa',
              padding: '20px'
            }}
          >
            <Space direction="vertical" size={8} style={{ width: '100%', marginBottom: '16px' }}>
              <Text type="secondary" style={{ fontSize: '12px', color: '#8c8c8c' }}>
                Dados importados do XML
              </Text>
              <Text type="secondary" style={{ fontSize: '11px', color: '#bfbfbf' }}>
                Somente leitura - não editável
              </Text>
            </Space>

            {/* Formulário Original */}
            {renderSection('Identificação', [
              { field: 'numeroCte', label: 'Número CT-e' },
              { field: 'serieCte', label: 'Série' },
              { field: 'dataEmissaoCte', label: 'Data Emissão' },
              { field: 'chaveAcessoCte', label: 'Chave Acesso' },
              { field: 'tipoCte', label: 'Tipo CT-e' },
              { field: 'naturezaOperacao', label: 'Natureza Operação' },
              { field: 'cfop', label: 'CFOP' },
              { field: 'modal', label: 'Modal' }
            ], originalCte, true)}

            {renderSection('Valores', [
              { field: 'valorTotal', label: 'Valor Total', type: 'number' },
              { field: 'valorReceber', label: 'Valor a Receber', type: 'number' },
              { field: 'valorImposto', label: 'Valor Imposto', type: 'number' },
              { field: 'valorCarga', label: 'Valor Carga', type: 'number' },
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
          </Card>
        </Col>

        {/* Card Editável - Verde */}
        <Col span={12} style={{ paddingLeft: 8, paddingRight: 0 }}>
          <Card 
            title={
              <Space>
                <Badge 
                  count="EDITÁVEL" 
                  style={{ 
                    backgroundColor: '#52c41a', 
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    padding: '2px 8px',
                    borderRadius: '4px'
                  }} 
                />
                <Text strong style={{ color: '#52c41a', fontSize: '18px' }}>Nova CT-e</Text>
                <EditOutlined style={{ color: '#52c41a', fontSize: '14px' }} />
              </Space>
            }
            style={{ 
              border: '2px solid #52c41a',
              borderRadius: '8px',
              height: '100%',
              width: '100%'
            }}
            headStyle={{ 
              backgroundColor: '#f6ffed', 
              borderBottom: '2px solid #52c41a',
              padding: '16px'
            }}
            bodyStyle={{ 
              backgroundColor: '#ffffff',
              padding: '20px'
            }}
          >
            <Space direction="vertical" size={8} style={{ width: '100%', marginBottom: '16px' }}>
              <Text type="secondary" style={{ fontSize: '12px', color: '#52c41a' }}>
                Edite os campos que precisam ser alterados
              </Text>
              <Text type="secondary" style={{ fontSize: '11px', color: '#95de64' }}>
                Campos modificados aparecerão destacados
              </Text>
            </Space>

            {/* Formulário Editável */}
            {renderSection('Identificação', [
              { field: 'numeroCte', label: 'Número CT-e' },
              { field: 'serieCte', label: 'Série' },
              { field: 'dataEmissaoCte', label: 'Data Emissão' },
              { field: 'chaveAcessoCte', label: 'Chave Acesso' },
              { field: 'tipoCte', label: 'Tipo CT-e' },
              { field: 'naturezaOperacao', label: 'Natureza Operação' },
              { field: 'cfop', label: 'CFOP' },
              { field: 'modal', label: 'Modal' }
            ], newCte, false)}

            {renderSection('Valores', [
              { field: 'valorTotal', label: 'Valor Total', type: 'number' },
              { field: 'valorReceber', label: 'Valor a Receber', type: 'number' },
              { field: 'valorImposto', label: 'Valor Imposto', type: 'number' },
              { field: 'valorCarga', label: 'Valor Carga', type: 'number' },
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
          </Card>
        </Col>
      </Row>

      {/* Seções Expansíveis com Dados Completos */}
      {comprehensiveData && (
        <div style={{ marginTop: '24px' }}>
          <Title level={4} style={{ marginBottom: '16px', textAlign: 'center' }}>
            Dados Completos da CT-e
          </Title>
          
          <Collapse size="large" style={{ marginBottom: 16 }}>
            {/* Identificação */}
            {comprehensiveData.identificacao && (
              <Collapse.Panel 
                header={
                  <Space>
                    <InfoCircleOutlined />
                    <Text strong>Identificação</Text>
                  </Space>
                } 
                key="identificacao"
              >
                <Card size="small">
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="Código UF">{comprehensiveData.identificacao.codigoUf || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Código CT-e">{comprehensiveData.identificacao.codigoCte || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tipo Impressão">{comprehensiveData.identificacao.tipoImpressao || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tipo Emissão">{comprehensiveData.identificacao.tipoEmissao || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Código Verificador">{comprehensiveData.identificacao.codigoVerificador || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Ambiente SEFAZ">{comprehensiveData.identificacao.ambienteSefaz || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Processo Emissão">{comprehensiveData.identificacao.processoEmissao || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Versão Processo">{comprehensiveData.identificacao.versaoProcesso || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tomador">{comprehensiveData.identificacao.tomador || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Collapse.Panel>
            )}

            {/* Emitente */}
            {comprehensiveData.emitente && (
              <Collapse.Panel 
                header={
                  <Space>
                    <BankOutlined />
                    <Text strong>Emitente</Text>
                  </Space>
                } 
                key="emitente"
              >
                <Card size="small">
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="CNPJ">{comprehensiveData.emitente.cnpjEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="IE">{comprehensiveData.emitente.ieEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Nome">{comprehensiveData.emitente.nomeEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Fantasia">{comprehensiveData.emitente.fantasiaEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="CRT">{comprehensiveData.emitente.crtEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Logradouro">{comprehensiveData.emitente.logradouroEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Número">{comprehensiveData.emitente.numeroEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Bairro">{comprehensiveData.emitente.bairroEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Município">{comprehensiveData.emitente.municipioEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="UF">{comprehensiveData.emitente.ufEmitente || '-'}</Descriptions.Item>
                    <Descriptions.Item label="CEP">{comprehensiveData.emitente.cepEmitente || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Collapse.Panel>
            )}

            {/* Participantes */}
            <Collapse.Panel 
              header={
                <Space>
                  <UserOutlined />
                  <Text strong>Participantes</Text>
                  <Badge count={4} style={{ backgroundColor: '#52c41a' }} />
                </Space>
              } 
              key="participantes"
            >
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
            </Collapse.Panel>

            {/* Valores e Prestação */}
            <Collapse.Panel 
              header={
                <Space>
                  <DollarOutlined />
                  <Text strong>Valores e Prestação</Text>
                </Space>
              } 
              key="valores"
            >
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
              
              {comprehensiveData.componentesPrestacao && comprehensiveData.componentesPrestacao.length > 0 && (
                <Card size="small" style={{ marginTop: 16 }}>
                  <Title level={5}>Componentes da Prestação</Title>
                  <Row gutter={[16, 8]}>
                    {comprehensiveData.componentesPrestacao.map((comp: any, index: number) => (
                      <Col span={8} key={index}>
                        <Card size="small">
                          <Text strong>{comp.nomeComponente}</Text>
                          <br />
                          <Text type="secondary">{formatCurrency(comp.valorComponente)}</Text>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card>
              )}
            </Collapse.Panel>

            {/* Modal Aéreo */}
            {comprehensiveData.modalAereo && (
              <Collapse.Panel 
                header={
                  <Space>
                    <GlobalOutlined />
                    <Text strong>Modal Aéreo</Text>
                  </Space>
                } 
                key="modalAereo"
              >
                <Card size="small">
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="Número OCA">{comprehensiveData.modalAereo.numeroOca || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Classe Tarifa">{comprehensiveData.modalAereo.classeTarifa || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Valor Tarifa">{formatCurrency(comprehensiveData.modalAereo.valorTarifa)}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Collapse.Panel>
            )}

            {/* Fluxos */}
            {comprehensiveData.fluxos && comprehensiveData.fluxos.length > 0 && (
              <Collapse.Panel 
                header={
                  <Space>
                    <GlobalOutlined />
                    <Text strong>Fluxos</Text>
                  </Space>
                } 
                key="fluxos"
              >
                <Card size="small">
                  <Row gutter={[16, 8]}>
                    {comprehensiveData.fluxos.map((fluxo: any, index: number) => (
                      <Col span={8} key={index}>
                        <Card size="small">
                          <Text strong>Fluxo {fluxo.sequencia}</Text>
                          <br />
                          <Text type="secondary">{fluxo.aeroportoOrigem} → {fluxo.aeroportoDestino}</Text>
                          {fluxo.observacoes && (
                            <>
                              <br />
                              <Text type="secondary" style={{ fontSize: '12px' }}>{fluxo.observacoes}</Text>
                            </>
                          )}
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card>
              </Collapse.Panel>
            )}

            {/* Documentos Anexos */}
            {comprehensiveData.documentosAnexos && comprehensiveData.documentosAnexos.length > 0 && (
              <Collapse.Panel 
                header={
                  <Space>
                    <FileProtectOutlined />
                    <Text strong>Documentos Anexos</Text>
                  </Space>
                } 
                key="documentosAnexos"
              >
                <Card size="small">
                  <Row gutter={[16, 8]}>
                    {comprehensiveData.documentosAnexos.map((doc: any, index: number) => (
                      <Col span={12} key={index}>
                        <Card size="small">
                          <Text strong>{doc.tipoDocumento}</Text>
                          <br />
                          <Text type="secondary" style={{ fontSize: '12px' }}>{doc.chaveDocumento}</Text>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card>
              </Collapse.Panel>
            )}

            {/* Complementos */}
            {comprehensiveData.complementos && (
              <Collapse.Panel 
                header={
                  <Space>
                    <SettingOutlined />
                    <Text strong>Complementos</Text>
                  </Space>
                } 
                key="complementos"
              >
                <Card size="small">
                  <Descriptions column={2} size="small">
                    <Descriptions.Item label="Característica Adicional">{comprehensiveData.complementos.caracAdicional || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Característica Serviço">{comprehensiveData.complementos.caracServico || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Origem Cálculo">{comprehensiveData.complementos.origemCalculo || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Destino Cálculo">{comprehensiveData.complementos.destinoCalculo || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Observação Complementar" span={2}>{comprehensiveData.complementos.observacaoComplementar || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Collapse.Panel>
            )}

            {/* Protocolo */}
            {comprehensiveData.protocolo && (
              <Collapse.Panel 
                header={
                  <Space>
                    <CheckCircleOutlined />
                    <Text strong>Protocolo de Autorização</Text>
                  </Space>
                } 
                key="protocolo"
              >
                <Card size="small">
                  <Descriptions column={3} size="small">
                    <Descriptions.Item label="Número Protocolo">{comprehensiveData.protocolo.numeroProtocolo || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Data Autorização">{formatDate(comprehensiveData.protocolo.dataAutorizacao)}</Descriptions.Item>
                    <Descriptions.Item label="Status Código">{comprehensiveData.protocolo.statusSefazCodigo || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Status Motivo" span={3}>{comprehensiveData.protocolo.statusSefazMotivo || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Collapse.Panel>
            )}
          </Collapse>
        </div>
      )}
    </div>
  )
}

export default CteComparison
