import React, { useState } from 'react';
import { Card, Col, Row, Typography, Input, InputNumber, Space, Descriptions, Button, Form } from 'antd';
import { 
  UserOutlined, 
  DollarOutlined, 
  FileTextOutlined,
  TruckOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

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

interface CteEditableCardsProps {
  originalCte: CteData
  newCte: CteData
  comprehensiveData?: any
  onFieldChange?: (field: string, value: any) => void
}

const CteEditableCardsSimple: React.FC<CteEditableCardsProps> = ({ 
  originalCte, 
  newCte, 
  comprehensiveData, 
  onFieldChange 
}) => {
  const [editingCard, setEditingCard] = useState<string | null>(null)
  const [form] = Form.useForm()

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

  const handleEdit = (cardKey: string) => {
    setEditingCard(cardKey)
    form.setFieldsValue(newCte)
  }

  const handleSave = () => {
    form.validateFields().then(values => {
      if (onFieldChange) {
        Object.keys(values).forEach(field => {
          onFieldChange(field, values[field])
        })
      }
      setEditingCard(null)
    })
  }

  const handleCancel = () => {
    setEditingCard(null)
    form.resetFields()
  }

  const renderEditableField = (field: string, label: string, value: any, type: 'text' | 'number' | 'textarea' = 'text') => {
    const isEditing = editingCard !== null
    
    if (isEditing) {
      const inputProps = {
        value: value || '',
        style: { width: '100%' }
      }

      const handleChange = (e: any) => {
        const newValue = type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value
        form.setFieldValue(field, newValue)
      }

      switch (type) {
        case 'number':
          return (
            <Form.Item name={field} style={{ margin: 0 }}>
              <InputNumber
                {...inputProps}
                onChange={handleChange}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => Number(value?.replace(/\$\s?|(,*)/g, '')) || 0}
              />
            </Form.Item>
          )
        case 'textarea':
          return (
            <Form.Item name={field} style={{ margin: 0 }}>
              <Input.TextArea
                {...inputProps}
                onChange={handleChange}
                rows={3}
              />
            </Form.Item>
          )
        default:
          return (
            <Form.Item name={field} style={{ margin: 0 }}>
              <Input
                {...inputProps}
                onChange={handleChange}
              />
            </Form.Item>
          )
      }
    } else {
      return (
        <Text style={{ 
          fontSize: '14px',
          color: value ? '#262626' : '#8c8c8c'
        }}>
          {value || '-'}
        </Text>
      )
    }
  }

  const renderCard = (key: string, title: string, icon: React.ReactNode, children: React.ReactNode) => {
    const isEditing = editingCard === key
    
    return (
      <Card
        key={key}
        title={
          <Space>
            {icon}
            <Text strong>{title}</Text>
            {isEditing && <Text type="warning">(Editando)</Text>}
          </Space>
        }
        extra={
          <Space>
            {!isEditing ? (
              <Button 
                type="primary" 
                icon={<EditOutlined />} 
                size="small"
                onClick={() => handleEdit(key)}
              >
                Editar
              </Button>
            ) : (
              <Space>
                <Button 
                  type="primary" 
                  icon={<SaveOutlined />} 
                  size="small"
                  onClick={handleSave}
                >
                  Salvar
                </Button>
                <Button 
                  icon={<CloseOutlined />} 
                  size="small"
                  onClick={handleCancel}
                >
                  Cancelar
                </Button>
              </Space>
            )}
          </Space>
        }
        style={{
          marginBottom: 16,
          border: isEditing ? '2px solid #1890ff' : '1px solid #d9d9d9'
        }}
      >
        {children}
      </Card>
    )
  }

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3} style={{ marginBottom: '24px', textAlign: 'center' }}>
        Editar CT-e - Dados Completos
      </Title>
      
      <Form form={form} layout="vertical">
        <Row gutter={[16, 16]}>
          {/* Informações Básicas */}
          {renderCard(
            'basicas',
            'Informações Básicas',
            <FileTextOutlined style={{ color: '#1890ff' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Número CT-e:</Text>
                {renderEditableField('numeroCte', 'Número CT-e', newCte.numeroCte, 'number')}
              </Col>
              <Col span={8}>
                <Text strong>Série:</Text>
                {renderEditableField('serieCte', 'Série', newCte.serieCte)}
              </Col>
              <Col span={8}>
                <Text strong>Data Emissão:</Text>
                {renderEditableField('dataEmissaoCte', 'Data Emissão', newCte.dataEmissaoCte)}
              </Col>
              <Col span={12}>
                <Text strong>Chave de Acesso:</Text>
                {renderEditableField('chaveAcessoCte', 'Chave de Acesso', newCte.chaveAcessoCte)}
              </Col>
              <Col span={6}>
                <Text strong>Tipo Serviço:</Text>
                {renderEditableField('tipoServico', 'Tipo Serviço', newCte.tipoServico)}
              </Col>
              <Col span={6}>
                <Text strong>Modal:</Text>
                {renderEditableField('modal', 'Modal', newCte.modal)}
              </Col>
            </Row>
          )}

          {/* Valores */}
          {renderCard(
            'valores',
            'Valores',
            <DollarOutlined style={{ color: '#52c41a' }} />,
            <Row gutter={[16, 8]}>
              <Col span={6}>
                <Text strong>Valor Total:</Text>
                {renderEditableField('valorTotal', 'Valor Total', newCte.valorTotal, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Valor a Receber:</Text>
                {renderEditableField('valorReceber', 'Valor a Receber', newCte.valorReceber, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Valor Imposto:</Text>
                {renderEditableField('valorImposto', 'Valor Imposto', newCte.valorImposto, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Valor Carga:</Text>
                {renderEditableField('valorCarga', 'Valor Carga', newCte.valorCarga, 'number')}
              </Col>
            </Row>
          )}

          {/* Carga */}
          {renderCard(
            'carga',
            'Carga e Transporte',
            <TruckOutlined style={{ color: '#fa8c16' }} />,
            <Row gutter={[16, 8]}>
              <Col span={6}>
                <Text strong>Peso Bruto (kg):</Text>
                {renderEditableField('pesoBruto', 'Peso Bruto', newCte.pesoBruto, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Peso Líquido (kg):</Text>
                {renderEditableField('pesoLiquido', 'Peso Líquido', newCte.pesoLiquido, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Quantidade Volumes:</Text>
                {renderEditableField('quantidadeVolumes', 'Quantidade Volumes', newCte.quantidadeVolumes, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Espécie Volumes:</Text>
                {renderEditableField('especieVolumes', 'Espécie Volumes', newCte.especieVolumes)}
              </Col>
            </Row>
          )}

          {/* Observações */}
          {renderCard(
            'observacoes',
            'Observações',
            <FileTextOutlined style={{ color: '#8c8c8c' }} />,
            <Row gutter={[16, 8]}>
              <Col span={24}>
                <Text strong>Observações:</Text>
                {renderEditableField('observacoes', 'Observações', newCte.observacoes, 'textarea')}
              </Col>
            </Row>
          )}
        </Row>

        {/* Dados Completos do Backend */}
        {comprehensiveData && (
          <div style={{ marginTop: '32px' }}>
            <Title level={4} style={{ marginBottom: '16px', textAlign: 'center' }}>
              Dados Completos Extraídos do XML
            </Title>
            
            <Row gutter={[16, 16]}>
              {/* Identificação */}
              {comprehensiveData.identificacao && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <FileTextOutlined style={{ marginRight: 8 }} />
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
                      <UserOutlined style={{ marginRight: 8 }} />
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

              {/* Valores e Prestação */}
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

              {/* Percurso */}
              {comprehensiveData.percurso && comprehensiveData.percurso.length > 0 && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <TruckOutlined style={{ marginRight: 8 }} />
                      Percurso
                    </Title>
                    <Row gutter={[16, 8]}>
                      {comprehensiveData.percurso.map((percurso: any, index: number) => (
                        <Col span={8} key={index}>
                          <Card size="small">
                            <Text strong>Sequência {percurso.sequencia}</Text>
                            <br />
                            <Text type="secondary">{percurso.nomeMunicipio} - {percurso.uf}</Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              {percurso.tipoOperacao}
                            </Text>
                            {percurso.observacoes && (
                              <>
                                <br />
                                <Text type="secondary" style={{ fontSize: '12px' }}>{percurso.observacoes}</Text>
                              </>
                            )}
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </Card>
                </Col>
              )}
            </Row>
          </div>
        )}
      </Form>
    </div>
  )
}

export default CteEditableCardsSimple



