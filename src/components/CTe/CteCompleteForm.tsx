import React, { useState } from 'react';
import { Card, Col, Row, Typography, Input, InputNumber, Space, Descriptions, Button, Form, DatePicker } from 'antd';
import { 
  UserOutlined, 
  DollarOutlined, 
  FileTextOutlined,
  TruckOutlined,
  
  InfoCircleOutlined,
  BankOutlined,
  GlobalOutlined,
  SettingOutlined,
  FileProtectOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  HomeOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface CteCompleteFormProps {
  originalCte: any
  newCte: any
  comprehensiveData?: any
  onFieldChange?: (field: string, value: any) => void
}

const CteCompleteForm: React.FC<CteCompleteFormProps> = ({ 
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

  const renderEditableField = (field: string, label: string, value: any, type: 'text' | 'number' | 'textarea' | 'date' = 'text') => {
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
        case 'date':
          return (
            <Form.Item name={field} style={{ margin: 0 }}>
              <DatePicker
                style={{ width: '100%' }}
                format="DD/MM/YYYY"
                value={value ? dayjs(value) : null}
                onChange={(date) => form.setFieldValue(field, date ? date.format('YYYY-MM-DD') : '')}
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

  const renderCard = (key: string, title: string, icon: React.ReactNode, children: React.ReactNode, span: number = 24) => {
    const isEditing = editingCard === key
    
    return (
      <Col span={span} key={key}>
        <Card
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
            border: isEditing ? '2px solid #1890ff' : '1px solid #d9d9d9',
            height: '100%'
          }}
        >
          {children}
        </Card>
      </Col>
    )
  }

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3} style={{ marginBottom: '24px', textAlign: 'center' }}>
        Editar CT-e - Formulário Completo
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
                {renderEditableField('dataEmissaoCte', 'Data Emissão', newCte.dataEmissaoCte, 'date')}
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
              <Col span={8}>
                <Text strong>Tipo CT-e:</Text>
                {renderEditableField('tipoCte', 'Tipo CT-e', newCte.tipoCte)}
              </Col>
              <Col span={8}>
                <Text strong>Natureza Operação:</Text>
                {renderEditableField('naturezaOperacao', 'Natureza Operação', newCte.naturezaOperacao)}
              </Col>
              <Col span={8}>
                <Text strong>CFOP:</Text>
                {renderEditableField('cfop', 'CFOP', newCte.cfop)}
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
              <Col span={12}>
                <Text strong>Marca Volumes:</Text>
                {renderEditableField('marcaVolumes', 'Marca Volumes', newCte.marcaVolumes)}
              </Col>
              <Col span={12}>
                <Text strong>Número Volumes:</Text>
                {renderEditableField('numeroVolumes', 'Número Volumes', newCte.numeroVolumes)}
              </Col>
            </Row>
          )}

          {/* Origem */}
          {renderCard(
            'origem',
            'Origem',
            <EnvironmentOutlined style={{ color: '#722ed1' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Código Município:</Text>
                {renderEditableField('codigoMunicipioOrigem', 'Código Município', newCte.codigoMunicipioOrigem)}
              </Col>
              <Col span={8}>
                <Text strong>Nome Município:</Text>
                {renderEditableField('nomeMunicipioOrigem', 'Nome Município', newCte.nomeMunicipioOrigem)}
              </Col>
              <Col span={8}>
                <Text strong>UF:</Text>
                {renderEditableField('ufOrigem', 'UF', newCte.ufOrigem)}
              </Col>
            </Row>
          )}

          {/* Destino */}
          {renderCard(
            'destino',
            'Destino',
            <EnvironmentOutlined style={{ color: '#eb2f96' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Código Município:</Text>
                {renderEditableField('codigoMunicipioDestino', 'Código Município', newCte.codigoMunicipioDestino)}
              </Col>
              <Col span={8}>
                <Text strong>Nome Município:</Text>
                {renderEditableField('nomeMunicipioDestino', 'Nome Município', newCte.nomeMunicipioDestino)}
              </Col>
              <Col span={8}>
                <Text strong>UF:</Text>
                {renderEditableField('ufDestino', 'UF', newCte.ufDestino)}
              </Col>
            </Row>
          )}

          {/* Coleta */}
          {renderCard(
            'coleta',
            'Coleta',
            <TruckOutlined style={{ color: '#13c2c2' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Código Município:</Text>
                {renderEditableField('codigoMunicipioColeta', 'Código Município', newCte.codigoMunicipioColeta)}
              </Col>
              <Col span={8}>
                <Text strong>Nome Município:</Text>
                {renderEditableField('nomeMunicipioColeta', 'Nome Município', newCte.nomeMunicipioColeta)}
              </Col>
              <Col span={8}>
                <Text strong>UF:</Text>
                {renderEditableField('ufColeta', 'UF', newCte.ufColeta)}
              </Col>
              <Col span={6}>
                <Text strong>CEP:</Text>
                {renderEditableField('cepColeta', 'CEP', newCte.cepColeta)}
              </Col>
              <Col span={12}>
                <Text strong>Logradouro:</Text>
                {renderEditableField('logradouroColeta', 'Logradouro', newCte.logradouroColeta)}
              </Col>
              <Col span={6}>
                <Text strong>Número:</Text>
                {renderEditableField('numeroColeta', 'Número', newCte.numeroColeta)}
              </Col>
              <Col span={12}>
                <Text strong>Complemento:</Text>
                {renderEditableField('complementoColeta', 'Complemento', newCte.complementoColeta)}
              </Col>
              <Col span={12}>
                <Text strong>Bairro:</Text>
                {renderEditableField('bairroColeta', 'Bairro', newCte.bairroColeta)}
              </Col>
            </Row>
          )}

          {/* Entrega */}
          {renderCard(
            'entrega',
            'Entrega',
            <CheckCircleOutlined style={{ color: '#52c41a' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Código Município:</Text>
                {renderEditableField('codigoMunicipioEntrega', 'Código Município', newCte.codigoMunicipioEntrega)}
              </Col>
              <Col span={8}>
                <Text strong>Nome Município:</Text>
                {renderEditableField('nomeMunicipioEntrega', 'Nome Município', newCte.nomeMunicipioEntrega)}
              </Col>
              <Col span={8}>
                <Text strong>UF:</Text>
                {renderEditableField('ufEntrega', 'UF', newCte.ufEntrega)}
              </Col>
              <Col span={6}>
                <Text strong>CEP:</Text>
                {renderEditableField('cepEntrega', 'CEP', newCte.cepEntrega)}
              </Col>
              <Col span={12}>
                <Text strong>Logradouro:</Text>
                {renderEditableField('logradouroEntrega', 'Logradouro', newCte.logradouroEntrega)}
              </Col>
              <Col span={6}>
                <Text strong>Número:</Text>
                {renderEditableField('numeroEntrega', 'Número', newCte.numeroEntrega)}
              </Col>
              <Col span={12}>
                <Text strong>Complemento:</Text>
                {renderEditableField('complementoEntrega', 'Complemento', newCte.complementoEntrega)}
              </Col>
              <Col span={12}>
                <Text strong>Bairro:</Text>
                {renderEditableField('bairroEntrega', 'Bairro', newCte.bairroEntrega)}
              </Col>
              <Col span={6}>
                <Text strong>Data Prevista:</Text>
                {renderEditableField('dataEntregaPrevista', 'Data Prevista', newCte.dataEntregaPrevista, 'date')}
              </Col>
              <Col span={6}>
                <Text strong>Hora Prevista:</Text>
                {renderEditableField('horaEntregaPrevista', 'Hora Prevista', newCte.horaEntregaPrevista)}
              </Col>
            </Row>
          )}

          {/* Redespacho */}
          {renderCard(
            'redespacho',
            'Redespacho',
            <TruckOutlined style={{ color: '#fa541c' }} />,
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Text strong>Código Município:</Text>
                {renderEditableField('codigoMunicipioRedespacho', 'Código Município', newCte.codigoMunicipioRedespacho)}
              </Col>
              <Col span={8}>
                <Text strong>Nome Município:</Text>
                {renderEditableField('nomeMunicipioRedespacho', 'Nome Município', newCte.nomeMunicipioRedespacho)}
              </Col>
              <Col span={8}>
                <Text strong>UF:</Text>
                {renderEditableField('ufRedespacho', 'UF', newCte.ufRedespacho)}
              </Col>
            </Row>
          )}

          {/* Documento Anterior */}
          {renderCard(
            'documentoAnterior',
            'Documento Anterior',
            <FileTextOutlined style={{ color: '#8c8c8c' }} />,
            <Row gutter={[16, 8]}>
              <Col span={6}>
                <Text strong>Tipo Documento:</Text>
                {renderEditableField('tipoDocumentoAnterior', 'Tipo Documento', newCte.tipoDocumentoAnterior)}
              </Col>
              <Col span={6}>
                <Text strong>Número:</Text>
                {renderEditableField('numeroDocumentoAnterior', 'Número', newCte.numeroDocumentoAnterior, 'number')}
              </Col>
              <Col span={6}>
                <Text strong>Série:</Text>
                {renderEditableField('serieDocumentoAnterior', 'Série', newCte.serieDocumentoAnterior)}
              </Col>
              <Col span={6}>
                <Text strong>Subsérie:</Text>
                {renderEditableField('subserieDocumentoAnterior', 'Subsérie', newCte.subserieDocumentoAnterior)}
              </Col>
              <Col span={8}>
                <Text strong>Valor:</Text>
                {renderEditableField('valorDocumentoAnterior', 'Valor', newCte.valorDocumentoAnterior, 'number')}
              </Col>
              <Col span={8}>
                <Text strong>Data Emissão:</Text>
                {renderEditableField('dataEmissaoDocumentoAnterior', 'Data Emissão', newCte.dataEmissaoDocumentoAnterior, 'date')}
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
                      <Descriptions.Item label="Processo Emissão">{comprehensiveData.identificacao.processoEmissao || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Versão Processo">{comprehensiveData.identificacao.versaoProcesso || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Tomador">{comprehensiveData.identificacao.tomador || '-'}</Descriptions.Item>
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
                      <Descriptions.Item label="Número">{comprehensiveData.emitente.numeroEmitente || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Bairro">{comprehensiveData.emitente.bairroEmitente || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Município">{comprehensiveData.emitente.municipioEmitente || '-'}</Descriptions.Item>
                      <Descriptions.Item label="UF">{comprehensiveData.emitente.ufEmitente || '-'}</Descriptions.Item>
                      <Descriptions.Item label="CEP">{comprehensiveData.emitente.cepEmitente || '-'}</Descriptions.Item>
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
                </Card>
              </Col>

              {/* Modal Aéreo */}
              {comprehensiveData.modalAereo && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <GlobalOutlined style={{ marginRight: 8 }} />
                      Modal Aéreo
                    </Title>
                    <Descriptions column={3} size="small">
                      <Descriptions.Item label="Número OCA">{comprehensiveData.modalAereo.numeroOca || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Classe Tarifa">{comprehensiveData.modalAereo.classeTarifa || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Valor Tarifa">{formatCurrency(comprehensiveData.modalAereo.valorTarifa)}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>
              )}

              {/* Fluxos */}
              {comprehensiveData.fluxos && comprehensiveData.fluxos.length > 0 && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <GlobalOutlined style={{ marginRight: 8 }} />
                      Fluxos
                    </Title>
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
                </Col>
              )}

              {/* Documentos Anexos */}
              {comprehensiveData.documentosAnexos && comprehensiveData.documentosAnexos.length > 0 && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <FileProtectOutlined style={{ marginRight: 8 }} />
                      Documentos Anexos
                    </Title>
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
                </Col>
              )}

              {/* Complementos */}
              {comprehensiveData.complementos && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <SettingOutlined style={{ marginRight: 8 }} />
                      Complementos
                    </Title>
                    <Descriptions column={2} size="small">
                      <Descriptions.Item label="Característica Adicional">{comprehensiveData.complementos.caracAdicional || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Característica Serviço">{comprehensiveData.complementos.caracServico || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Origem Cálculo">{comprehensiveData.complementos.origemCalculo || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Destino Cálculo">{comprehensiveData.complementos.destinoCalculo || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Observação Complementar" span={2}>{comprehensiveData.complementos.observacaoComplementar || '-'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>
              )}

              {/* Protocolo */}
              {comprehensiveData.protocolo && (
                <Col span={24}>
                  <Card size="small">
                    <Title level={5}>
                      <CheckCircleOutlined style={{ marginRight: 8 }} />
                      Protocolo de Autorização
                    </Title>
                    <Descriptions column={3} size="small">
                      <Descriptions.Item label="Número Protocolo">{comprehensiveData.protocolo.numeroProtocolo || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Data Autorização">{formatDate(comprehensiveData.protocolo.dataAutorizacao)}</Descriptions.Item>
                      <Descriptions.Item label="Status Código">{comprehensiveData.protocolo.statusSefazCodigo || '-'}</Descriptions.Item>
                      <Descriptions.Item label="Status Motivo" span={3}>{comprehensiveData.protocolo.statusSefazMotivo || '-'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                </Col>
              )}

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

export default CteCompleteForm



