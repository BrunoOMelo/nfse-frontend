import React, { useState, useEffect } from 'react';
import { Card, Col, Row, Typography, Input, InputNumber, Space, Descriptions, Button, Form, Divider, Tag, Tooltip } from 'antd';
import { 
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  PlusOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  DollarOutlined,
  BankOutlined,
  FileTextOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface CteFormEnhancedProps {
  originalCte: any
  newCte: any
  comprehensiveData?: any
  onFieldChange?: (field: string, value: any) => void
}

const CteFormEnhanced: React.FC<CteFormEnhancedProps> = ({ 
  originalCte, 
  newCte, 
  comprehensiveData, 
  onFieldChange 
}) => {
  const [editingCard, setEditingCard] = useState<string | null>(null)
  const [form] = Form.useForm()
  const [componentesPrestacao, setComponentesPrestacao] = useState<any[]>(
    comprehensiveData?.componentesPrestacao || []
  )
  const [valoresCalculados, setValoresCalculados] = useState({
    valorTotalPrestacao: comprehensiveData?.prestacao?.valorTotalPrestacao || 0,
    valorBaseIcms: comprehensiveData?.impostos?.valorBaseIcms || 0,
    valorIcms: comprehensiveData?.impostos?.valorIcms || 0,
    aliquotaIcms: comprehensiveData?.impostos?.aliquotaIcms || 0
  })

  const formatCurrency = (value: number) => {
    if (!value) return '-'
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Funções de formatação monetária brasileira
  const formatCurrencyInput = (value: number | string) => {
    if (!value && value !== 0) return ''
    const numValue = typeof value === 'string' ? parseFloat(value) : value
    if (isNaN(numValue)) return ''
    
    // Limitar a 2 casas decimais
    const roundedValue = Math.round(numValue * 100) / 100
    
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(roundedValue)
  }

  const parseCurrencyInput = (value: string) => {
    if (!value) return 0
    
    // Remover formatação brasileira e converter para número
    const cleanValue = value
      .replace(/\./g, '') // Remove pontos (separadores de milhares)
      .replace(',', '.')  // Substitui vírgula por ponto (separador decimal)
      .replace(/[^\d.-]/g, '') // Remove caracteres não numéricos exceto ponto e hífen
    
    const numValue = parseFloat(cleanValue)
    return isNaN(numValue) ? 0 : numValue
  }

  // Função para formatação monetária que inicia pelos centavos
  const formatCurrencyInputBrazilian = (value: number | string) => {
    if (!value && value !== 0) return ''
    const numValue = typeof value === 'number' ? value : parseFloat(value)
    if (isNaN(numValue)) return ''
    
    // Limitar a 2 casas decimais
    const roundedValue = Math.round(numValue * 100) / 100
    
    // Formatação brasileira que inicia pelos centavos
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true
    }).format(roundedValue)
  }

  const parseCurrencyInputBrazilian = (value: string) => {
    if (!value) return 0
    
    // Remover formatação brasileira e converter para número
    const cleanValue = value
      .replace(/\./g, '') // Remove pontos (separadores de milhares)
      .replace(',', '.')  // Substitui vírgula por ponto (separador decimal)
      .replace(/[^\d.-]/g, '') // Remove caracteres não numéricos exceto ponto e hífen
    
    const numValue = parseFloat(cleanValue)
    return isNaN(numValue) ? 0 : numValue
  }

  const formatCurrencyDisplay = (value: number) => {
    if (!value && value !== 0) return '-'
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  // Funções de cálculo automático
  const calcularValorTotalPrestacao = () => {
    const total = componentesPrestacao.reduce((sum, comp) => sum + (comp.valorComponente || 0), 0)
    // Arredondar para 2 casas decimais
    const totalArredondado = Math.round(total * 100) / 100
    setValoresCalculados(prev => ({ ...prev, valorTotalPrestacao: totalArredondado }))
    return totalArredondado
  }

  const calcularIcms = (base: number, aliquota: number) => {
    const valorIcms = (base * aliquota) / 100
    // Arredondar para 2 casas decimais
    const valorIcmsArredondado = Math.round(valorIcms * 100) / 100
    const baseArredondada = Math.round(base * 100) / 100
    const aliquotaArredondada = Math.round(aliquota * 100) / 100
    
    setValoresCalculados(prev => ({ 
      ...prev, 
      valorBaseIcms: baseArredondada,
      aliquotaIcms: aliquotaArredondada,
      valorIcms: valorIcmsArredondado
    }))
    return valorIcmsArredondado
  }

  const atualizarValorTotal = () => {
    const novoTotal = calcularValorTotalPrestacao()
    form.setFieldValue('valorTotalPrestacao', novoTotal)
    if (onFieldChange) {
      onFieldChange('valorTotalPrestacao', novoTotal)
    }
  }

  const atualizarIcms = (base: number, aliquota: number) => {
    const novoIcms = calcularIcms(base, aliquota)
    form.setFieldValue('valorBaseIcms', base)
    form.setFieldValue('aliquotaIcms', aliquota)
    form.setFieldValue('valorIcms', novoIcms)
    if (onFieldChange) {
      onFieldChange('valorBaseIcms', base)
      onFieldChange('aliquotaIcms', aliquota)
      onFieldChange('valorIcms', novoIcms)
    }
  }

  // Inicializar cálculos quando o componente carrega
  useEffect(() => {
    if (comprehensiveData) {
      // Calcular valor total da prestação baseado nos componentes
      calcularValorTotalPrestacao()
      
      // Calcular ICMS se os dados estiverem disponíveis
      if (comprehensiveData.impostos?.valorBaseIcms && comprehensiveData.impostos?.aliquotaIcms) {
        calcularIcms(comprehensiveData.impostos.valorBaseIcms, comprehensiveData.impostos.aliquotaIcms)
      }
    }
  }, [comprehensiveData])

  const handleEdit = (cardKey: string) => {
    setEditingCard(cardKey)
    
    // Carregar valores específicos baseado no card
    let valuesToSet: any = {}
    
    if (cardKey === 'identificacao' && comprehensiveData?.identificacao) {
      valuesToSet = {
        codigoUf: comprehensiveData.identificacao.codigoUf,
        codigoCte: comprehensiveData.identificacao.codigoCte,
        tipoImpressao: comprehensiveData.identificacao.tipoImpressao,
        tipoEmissao: comprehensiveData.identificacao.tipoEmissao,
        codigoVerificador: comprehensiveData.identificacao.codigoVerificador,
        ambienteSefaz: comprehensiveData.identificacao.ambienteSefaz,
        processoEmissao: comprehensiveData.identificacao.processoEmissao,
        versaoProcesso: comprehensiveData.identificacao.versaoProcesso,
        tomador: comprehensiveData.identificacao.tomador
      }
    } else if (cardKey === 'emitente' && comprehensiveData?.emitente) {
      valuesToSet = {
        cnpjEmitente: comprehensiveData.emitente.cnpjEmitente,
        ieEmitente: comprehensiveData.emitente.ieEmitente,
        nomeEmitente: comprehensiveData.emitente.nomeEmitente,
        fantasiaEmitente: comprehensiveData.emitente.fantasiaEmitente,
        crtEmitente: comprehensiveData.emitente.crtEmitente,
        logradouroEmitente: comprehensiveData.emitente.logradouroEmitente,
        numeroEmitente: comprehensiveData.emitente.numeroEmitente,
        bairroEmitente: comprehensiveData.emitente.bairroEmitente,
        municipioEmitente: comprehensiveData.emitente.municipioEmitente,
        ufEmitente: comprehensiveData.emitente.ufEmitente,
        cepEmitente: comprehensiveData.emitente.cepEmitente
      }
    } else if (cardKey === 'valoresPrestacao') {
      valuesToSet = {
        valorTotalPrestacao: valoresCalculados.valorTotalPrestacao || comprehensiveData?.prestacao?.valorTotalPrestacao,
        valorReceber: comprehensiveData?.prestacao?.valorReceber,
        valorBaseIcms: valoresCalculados.valorBaseIcms || comprehensiveData?.impostos?.valorBaseIcms,
        aliquotaIcms: valoresCalculados.aliquotaIcms || comprehensiveData?.impostos?.aliquotaIcms,
        valorIcms: valoresCalculados.valorIcms || comprehensiveData?.impostos?.valorIcms,
        valorTotalTributos: comprehensiveData?.impostos?.valorTotalTributos
      }
    } else {
      // Para outros cards, usar newCte como fallback
      valuesToSet = newCte
    }
    
    form.setFieldsValue(valuesToSet)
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

  const handleAddComponente = () => {
    const newComponente = {
      idComponente: `temp_${Date.now()}`,
      nomeComponente: '',
      valorComponente: 0
    }
    const newComponentes = [...componentesPrestacao, newComponente]
    setComponentesPrestacao(newComponentes)
    // Recalcular total após adicionar
    setTimeout(() => atualizarValorTotal(), 100)
  }

  const handleRemoveComponente = (index: number) => {
    const newComponentes = componentesPrestacao.filter((_, i) => i !== index)
    setComponentesPrestacao(newComponentes)
    // Recalcular total após remover
    setTimeout(() => atualizarValorTotal(), 100)
  }

  const handleComponenteChange = (index: number, field: string, value: any) => {
    const newComponentes = [...componentesPrestacao]
    
    // Arredondar valor monetário para 2 casas decimais
    let processedValue = value
    if (field === 'valorComponente') {
      processedValue = Math.round((value || 0) * 100) / 100
    }
    
    newComponentes[index] = {
      ...newComponentes[index],
      [field]: processedValue
    }
    setComponentesPrestacao(newComponentes)
    
    // Se mudou o valor, recalcular total
    if (field === 'valorComponente') {
      setTimeout(() => atualizarValorTotal(), 100)
    }
  }

  const renderEditableField = (field: string, label: string, value: any, type: 'text' | 'number' | 'textarea' = 'text', span: number = 8, tooltip?: string, autoCalculate?: boolean) => {
    const isEditing = editingCard !== null
    
    if (isEditing) {
      // Usar valor do formulário se estiver editando, senão usar o valor passado
      const formValue = form.getFieldValue(field)
      const currentValue = formValue !== undefined ? formValue : value
      
      const inputProps = {
        value: currentValue || '',
        style: { width: '100%' }
      }

      const handleChange = (value: any) => {
        let newValue: any
        if (type === 'number') {
          // Para InputNumber, o valor já vem como number
          newValue = typeof value === 'number' ? value : (parseFloat(value) || 0)
          
          // Limitar a 2 casas decimais para valores monetários
          if (autoCalculate || field.includes('valor') || field.includes('Valor')) {
            newValue = Math.round(newValue * 100) / 100
          }
        } else {
          // Para Input e TextArea, o valor vem do evento
          newValue = value
        }
        
        form.setFieldValue(field, newValue)
        
        // Cálculos automáticos
        if (autoCalculate) {
          if (field === 'valorBaseIcms') {
            const aliquota = form.getFieldValue('aliquotaIcms') || valoresCalculados.aliquotaIcms
            atualizarIcms(newValue, aliquota)
          } else if (field === 'aliquotaIcms') {
            const base = form.getFieldValue('valorBaseIcms') || valoresCalculados.valorBaseIcms
            atualizarIcms(base, newValue)
          }
        }
      }

      const labelElement = (
        <div style={{ marginBottom: '8px' }}>
          <Text strong style={{ fontSize: '13px', color: '#666' }}>
            {label}:
            {autoCalculate && <Tag color="blue" style={{ marginLeft: '8px', fontSize: '10px' }}>AUTO</Tag>}
          </Text>
        </div>
      )

      switch (type) {
        case 'number':
          return (
            <Col span={span}>
              {tooltip ? (
                <Tooltip title={tooltip} placement="top">
                  {labelElement}
                </Tooltip>
              ) : labelElement}
              <Form.Item name={field} style={{ margin: 0 }}>
                <InputNumber
                  {...inputProps}
                  onChange={(value) => handleChange(value)}
                  formatter={(value) => {
                    if (!value) return ''
                    const numValue = typeof value === 'number' ? value : parseFloat(value)
                    if (isNaN(numValue)) return ''
                    
                    // Formatação brasileira que inicia pelos centavos
                    return formatCurrencyInputBrazilian(numValue)
                  }}
                  parser={(value) => {
                    if (!value) return ''
                    return parseCurrencyInputBrazilian(value)
                  }}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="0,00"
                />
              </Form.Item>
            </Col>
          )
        case 'textarea':
          return (
            <Col span={span}>
              {tooltip ? (
                <Tooltip title={tooltip} placement="top">
                  {labelElement}
                </Tooltip>
              ) : labelElement}
              <Form.Item name={field} style={{ margin: 0 }}>
                <Input.TextArea
                  {...inputProps}
                  onChange={(e) => handleChange(e.target.value)}
                  rows={3}
                />
              </Form.Item>
            </Col>
          )
        default:
          return (
            <Col span={span}>
              {tooltip ? (
                <Tooltip title={tooltip} placement="top">
                  {labelElement}
                </Tooltip>
              ) : labelElement}
              <Form.Item name={field} style={{ margin: 0 }}>
                <Input
                  {...inputProps}
                  onChange={(e) => handleChange(e.target.value)}
                />
              </Form.Item>
            </Col>
          )
      }
    } else {
      return (
        <Col span={span}>
          <div style={{ marginBottom: '8px' }}>
            <Text strong style={{ fontSize: '13px', color: '#666' }}>
              {label}:
              {autoCalculate && <Tag color="blue" style={{ marginLeft: '8px', fontSize: '10px' }}>AUTO</Tag>}
            </Text>
          </div>
          <Text style={{ 
            fontSize: '14px',
            color: value ? '#262626' : '#8c8c8c'
          }}>
            {type === 'number' && (field.includes('valor') || field.includes('Valor')) 
              ? formatCurrencyDisplay(value) 
              : (value || '-')
            }
          </Text>
        </Col>
      )
    }
  }

  const renderCard = (key: string, title: React.ReactNode, children: React.ReactNode, span: number = 24, icon?: React.ReactNode) => {
    const isEditing = editingCard === key
    
    return (
      <Col span={span} key={key}>
        <Card
          title={
            <Space>
              {icon}
              <Text strong style={{ fontSize: '16px' }}>{title}</Text>
              {isEditing && <Tag color="orange">Editando</Tag>}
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
            marginBottom: 20,
            border: isEditing ? '2px solid #1890ff' : '1px solid #d9d9d9',
            height: '100%',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            borderRadius: '8px'
          }}
          headStyle={{
            background: isEditing ? '#f0f8ff' : '#fafafa',
            borderBottom: '1px solid #e8e8e8',
            borderRadius: '8px 8px 0 0'
          }}
        >
          {children}
        </Card>
      </Col>
    )
  }

  return (
    <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
      <Title level={2} style={{ marginBottom: '32px', textAlign: 'center', color: '#1890ff' }}>
        <FileTextOutlined style={{ marginRight: '12px' }} />
        Editar CT-e - Formulário Completo
      </Title>
      
      <Form form={form} layout="vertical">
        <Row gutter={[20, 20]}>
          {/* Informações Básicas */}
          {renderCard(
            'basicas',
            'Informações Básicas',
            <Row gutter={[16, 16]}>
              {renderEditableField('numeroCte', 'Número CT-e', newCte.numeroCte, 'number', 6)}
              {renderEditableField('serieCte', 'Série', newCte.serieCte, 'text', 6)}
              {renderEditableField('dataEmissaoCte', 'Data Emissão', newCte.dataEmissaoCte, 'text', 6)}
              {renderEditableField('chaveAcessoCte', 'Chave de Acesso', newCte.chaveAcessoCte, 'text', 6)}
              {renderEditableField('tipoServico', 'Tipo Serviço', newCte.tipoServico, 'text', 6)}
              {renderEditableField('modal', 'Modal', newCte.modal, 'text', 6)}
              {renderEditableField('tipoCte', 'Tipo CT-e', newCte.tipoCte, 'text', 8)}
              {renderEditableField('naturezaOperacao', 'Natureza Operação', newCte.naturezaOperacao, 'text', 8)}
              {renderEditableField('cfop', 'CFOP', newCte.cfop, 'text', 8)}
            </Row>,
            24,
            <InfoCircleOutlined style={{ color: '#1890ff' }} />
          )}

          {/* Valores Básicos */}
          {renderCard(
            'valores',
            'Valores Básicos',
            <Row gutter={[16, 16]}>
              {renderEditableField('valorReceber', 'Valor a Receber', newCte.valorReceber, 'number', 6)}
              {renderEditableField('valorImposto', 'Valor Imposto', newCte.valorImposto, 'number', 6)}
              {renderEditableField('valorCarga', 'Valor Carga', newCte.valorCarga, 'number', 6)}
            </Row>,
            24,
            <DollarOutlined style={{ color: '#52c41a' }} />
          )}

          {/* Carga */}
          {renderCard(
            'carga',
            'Carga e Transporte',
            <Row gutter={[16, 16]}>
              {renderEditableField('pesoBruto', 'Peso Bruto (kg)', newCte.pesoBruto, 'number', 6)}
              {renderEditableField('pesoLiquido', 'Peso Líquido (kg)', newCte.pesoLiquido, 'number', 6)}
              {renderEditableField('quantidadeVolumes', 'Quantidade Volumes', newCte.quantidadeVolumes, 'number', 6)}
              {renderEditableField('especieVolumes', 'Espécie Volumes', newCte.especieVolumes, 'text', 6)}
              {renderEditableField('marcaVolumes', 'Marca Volumes', newCte.marcaVolumes, 'text', 12)}
              {renderEditableField('numeroVolumes', 'Número Volumes', newCte.numeroVolumes, 'text', 12)}
            </Row>,
            24,
            <FileTextOutlined style={{ color: '#fa8c16' }} />
          )}

          {/* Dados Completos do Backend - Editáveis */}
          {comprehensiveData && (
            <>
              <Divider style={{ margin: '32px 0' }} />

              {/* Identificação */}
              {comprehensiveData.identificacao && renderCard(
                'identificacao',
                'Identificação',
                <Row gutter={[16, 16]}>
                  {renderEditableField('codigoUf', 'Código UF', comprehensiveData.identificacao.codigoUf, 'text', 4)}
                  {renderEditableField('codigoCte', 'Código CT-e', comprehensiveData.identificacao.codigoCte, 'text', 4)}
                  {renderEditableField('tipoImpressao', 'Tipo Impressão', comprehensiveData.identificacao.tipoImpressao, 'text', 4)}
                  {renderEditableField('tipoEmissao', 'Tipo Emissão', comprehensiveData.identificacao.tipoEmissao, 'text', 4)}
                  {renderEditableField('codigoVerificador', 'Código Verificador', comprehensiveData.identificacao.codigoVerificador, 'text', 4)}
                  {renderEditableField('ambienteSefaz', 'Ambiente SEFAZ', comprehensiveData.identificacao.ambienteSefaz, 'text', 4)}
                  {renderEditableField('processoEmissao', 'Processo Emissão', comprehensiveData.identificacao.processoEmissao, 'text', 6)}
                  {renderEditableField('versaoProcesso', 'Versão Processo', comprehensiveData.identificacao.versaoProcesso, 'text', 6)}
                  {renderEditableField('tomador', 'Tomador', comprehensiveData.identificacao.tomador, 'text', 6)}
                </Row>,
                24,
                <InfoCircleOutlined style={{ color: '#1890ff' }} />
              )}

              {/* Emitente */}
              {comprehensiveData.emitente && renderCard(
                'emitente',
                'Emitente',
                <Row gutter={[16, 16]}>
                  {renderEditableField('cnpjEmitente', 'CNPJ', comprehensiveData.emitente.cnpjEmitente, 'text', 6)}
                  {renderEditableField('ieEmitente', 'IE', comprehensiveData.emitente.ieEmitente, 'text', 6)}
                  {renderEditableField('nomeEmitente', 'Nome', comprehensiveData.emitente.nomeEmitente, 'text', 12)}
                  {renderEditableField('fantasiaEmitente', 'Fantasia', comprehensiveData.emitente.fantasiaEmitente, 'text', 12)}
                  {renderEditableField('crtEmitente', 'CRT', comprehensiveData.emitente.crtEmitente, 'text', 4)}
                  {renderEditableField('logradouroEmitente', 'Logradouro', comprehensiveData.emitente.logradouroEmitente, 'text', 8)}
                  {renderEditableField('numeroEmitente', 'Número', comprehensiveData.emitente.numeroEmitente, 'text', 4)}
                  {renderEditableField('bairroEmitente', 'Bairro', comprehensiveData.emitente.bairroEmitente, 'text', 8)}
                  {renderEditableField('municipioEmitente', 'Município', comprehensiveData.emitente.municipioEmitente, 'text', 8)}
                  {renderEditableField('ufEmitente', 'UF', comprehensiveData.emitente.ufEmitente, 'text', 4)}
                  {renderEditableField('cepEmitente', 'CEP', comprehensiveData.emitente.cepEmitente, 'text', 4)}
                </Row>,
                24,
                <BankOutlined style={{ color: '#52c41a' }} />
              )}


              {/* Percurso */}
              {comprehensiveData.percurso && comprehensiveData.percurso.length > 0 && (
                <Col span={24}>
                  <Card
                    title={
                      <Space>
                        <FileTextOutlined style={{ color: '#722ed1' }} />
                        <Text strong style={{ fontSize: '16px' }}>Percurso</Text>
                      </Space>
                    }
                    style={{
                      marginBottom: 20,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      borderRadius: '8px'
                    }}
                    headStyle={{
                      background: '#fafafa',
                      borderBottom: '1px solid #e8e8e8',
                      borderRadius: '8px 8px 0 0'
                    }}
                  >
                    <Row gutter={[16, 16]}>
                      {comprehensiveData.percurso.map((percurso: any, index: number) => (
                        <Col span={8} key={index}>
                          <Card 
                            size="small"
                            style={{ 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                              height: '100%'
                            }}
                          >
                            <Text strong style={{ fontSize: '14px' }}>
                              Sequência {percurso.sequencia}
                            </Text>
                            <br />
                            <Text type="secondary" style={{ fontSize: '13px' }}>
                              {percurso.nomeMunicipio} - {percurso.uf}
                            </Text>
                            <br />
                            <Tag color="blue" style={{ marginTop: '8px' }}>
                              {percurso.tipoOperacao}
                            </Tag>
                            {percurso.observacoes && (
                              <>
                                <br />
                                <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
                                  {percurso.observacoes}
                                </Text>
                              </>
                            )}
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </Card>
                </Col>
              )}

              {/* TOTAIS E VALORES - Agrupados no Final */}
              <Divider style={{ margin: '32px 0', fontSize: '18px', fontWeight: 'bold', color: '#1890ff' }}>
                TOTAIS E VALORES
              </Divider>

              {/* Valores e Prestação - Editáveis */}
              {renderCard(
                'valoresPrestacao',
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Valores e Prestação
                  <Tooltip title="Os valores são calculados automaticamente: Valor Total = soma dos componentes da prestação; ICMS = Base × Alíquota / 100">
                    <InfoCircleOutlined style={{ color: '#1890ff' }} />
                  </Tooltip>
                </div>,
                <div>
                  <Row gutter={[16, 16]} style={{ marginBottom: '20px' }}>
                    <Col span={12}>
                      <Card size="small" title="Prestação" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <Row gutter={[8, 8]}>
                          {renderEditableField(
                            'valorTotalPrestacao', 
                            'Valor Total', 
                            valoresCalculados.valorTotalPrestacao || comprehensiveData.prestacao?.valorTotalPrestacao, 
                            'number', 
                            12,
                            'Valor total calculado automaticamente pela soma dos componentes da prestação',
                            true
                          )}
                          {renderEditableField('valorReceber', 'Valor a Receber', comprehensiveData.prestacao?.valorReceber, 'number', 12)}
                        </Row>
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card size="small" title="Impostos" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <Row gutter={[8, 8]}>
                          {renderEditableField(
                            'valorBaseIcms', 
                            'Base ICMS', 
                            valoresCalculados.valorBaseIcms || comprehensiveData.impostos?.valorBaseIcms, 
                            'number', 
                            12,
                            'Base de cálculo do ICMS. Ao alterar, o valor do ICMS será recalculado automaticamente.',
                            true
                          )}
                          {renderEditableField(
                            'aliquotaIcms', 
                            'Alíquota ICMS (%)', 
                            valoresCalculados.aliquotaIcms || comprehensiveData.impostos?.aliquotaIcms, 
                            'number', 
                            12,
                            'Alíquota do ICMS em percentual. Ao alterar, o valor do ICMS será recalculado automaticamente.',
                            true
                          )}
                          {renderEditableField(
                            'valorIcms', 
                            'Valor ICMS', 
                            valoresCalculados.valorIcms || comprehensiveData.impostos?.valorIcms, 
                            'number', 
                            12,
                            'Valor do ICMS calculado automaticamente: Base ICMS × Alíquota ICMS ÷ 100',
                            true
                          )}
                          {renderEditableField('valorTotalTributos', 'Total Tributos', comprehensiveData.impostos?.valorTotalTributos, 'number', 12)}
                        </Row>
                      </Card>
                    </Col>
                  </Row>
                  
                  {/* Componentes da Prestação - Editáveis */}
                  <Card 
                    size="small" 
                    title={
                      <Space>
                        <Text strong>Componentes da Prestação</Text>
                        <Tooltip title="Cada componente adicionado será automaticamente somado ao valor total da prestação">
                          <Tag color="green" style={{ fontSize: '10px' }}>AUTO-SOMA</Tag>
                        </Tooltip>
                      </Space>
                    } 
                    style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  >
                    <div style={{ marginBottom: '16px' }}>
                      <Tooltip title="Adicionar um novo componente à prestação. O valor total será recalculado automaticamente.">
                        <Button 
                          type="dashed" 
                          icon={<PlusOutlined />} 
                          onClick={handleAddComponente}
                          style={{ width: '100%' }}
                        >
                          Adicionar Componente
                        </Button>
                      </Tooltip>
                    </div>
                    <Row gutter={[16, 16]}>
                      {componentesPrestacao.map((comp: any, index: number) => (
                        <Col span={8} key={index}>
                          <Card 
                            size="small" 
                            style={{ 
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                              position: 'relative'
                            }}
                            extra={
                              <Button 
                                type="text" 
                                danger 
                                icon={<DeleteOutlined />} 
                                size="small"
                                onClick={() => handleRemoveComponente(index)}
                              />
                            }
                          >
                            <Form.Item 
                              label={
                                <Tooltip title="Nome descritivo do componente da prestação">
                                  <span>Nome</span>
                                </Tooltip>
                              } 
                              style={{ marginBottom: '8px' }}
                            >
                              <Input
                                value={comp.nomeComponente}
                                onChange={(e) => handleComponenteChange(index, 'nomeComponente', e.target.value)}
                                placeholder="Nome do componente"
                              />
                            </Form.Item>
                            <Form.Item 
                              label={
                                <Tooltip title="Valor do componente. Ao alterar, o valor total da prestação será recalculado automaticamente.">
                                  <span>Valor <Tag color="blue" style={{ fontSize: '9px' }}>AUTO</Tag></span>
                                </Tooltip>
                              } 
                              style={{ marginBottom: '0' }}
                            >
                              <InputNumber
                                value={comp.valorComponente}
                                onChange={(value) => handleComponenteChange(index, 'valorComponente', value || 0)}
                                formatter={(value) => {
                                  if (!value) return ''
                                  const numValue = typeof value === 'number' ? value : parseFloat(value)
                                  if (isNaN(numValue)) return ''
                                  
                                  // Formatação brasileira que inicia pelos centavos
                                  return `R$ ${formatCurrencyInputBrazilian(numValue)}`
                                }}
                                parser={(value) => {
                                  if (!value) return 0
                                  return parseCurrencyInputBrazilian(value.replace('R$ ', ''))
                                }}
                                precision={2}
                                style={{ width: '100%' }}
                                placeholder="R$ 0,00"
                              />
                            </Form.Item>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </Card>
                </div>,
                24,
                <DollarOutlined style={{ color: '#fa8c16' }} />
              )}
            </>
          )}
        </Row>
      </Form>
    </div>
  )
}

export default CteFormEnhanced

