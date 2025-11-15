'use client'

import React, { useState, useEffect } from 'react'
import { 
  Modal, 
  Steps, 
  Button, 
  Upload, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  InputNumber, 
  Card, 
  Typography, 
  Space, 
  Alert, 
  Spin, 
  Progress, 
  Divider,
  Row,
  Col,
  message,
  Tooltip,
  Collapse
} from 'antd'
import CteBasicDataStep from './CteBasicDataStep'
import CtePrestacoesStep from './CtePrestacoesStep'
import CteImpostosStep from './CteImpostosStep'
import CteResumoStep from './CteResumoStep'
import validationService from '@/services/validationService'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import { authorizedFetch } from '@/services/httpClient'

// Configurar dayjs com plugins
dayjs.extend(customParseFormat)
dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('pt-br')

// Função helper para converter datas de forma segura
const safeDayjs = (date: any) => {
  if (!date) return null
  
  try {
    // Se já é um objeto dayjs, retorna ele
    if (dayjs.isDayjs(date)) {
      return date
    }
    
    // Se é um objeto Date do JavaScript, converte diretamente
    if (date instanceof Date) {
      const dayjsDate = dayjs(date)
      if (dayjsDate && typeof dayjsDate.format === 'function') {
        return dayjsDate
      }
    }
    
    // Se é string, tenta diferentes formatos
    if (typeof date === 'string') {
      // Remove espaços e caracteres especiais
      const cleanDate = date.trim()
      
      // Primeiro tenta parsing automático para formatos ISO e PostgreSQL
      let dayjsDate = dayjs(cleanDate)
      if (dayjsDate && typeof dayjsDate.format === 'function') {
        return dayjsDate
      }
      
      // Se falhou, tenta formatos específicos incluindo PostgreSQL timestamp
      const formats = [
        'YYYY-MM-DD HH:mm:ss.SSSSSS[Z]', // PostgreSQL timestamp with timezone
        'YYYY-MM-DD HH:mm:ss.SSSSSS[+00]', // PostgreSQL timestamp with +00
        'YYYY-MM-DDTHH:mm:ssZ',
        'YYYY-MM-DDTHH:mm:ss.SSSZ',
        'YYYY-MM-DDTHH:mm:ss',
        'YYYY-MM-DD HH:mm:ss',
        'DD/MM/YYYY',
        'YYYY-MM-DD', 
        'DD-MM-YYYY',
        'MM/DD/YYYY',
        'YYYY/MM/DD',
        'DD/MM/YY'
      ]
      
      for (const format of formats) {
        dayjsDate = dayjs(cleanDate, format, true)
        if (dayjsDate && typeof dayjsDate.format === 'function') {
          return dayjsDate
        }
      }
    }
    
    // Tenta converter qualquer outro tipo
    const dayjsDate = dayjs(date)
    return (dayjsDate && typeof dayjsDate.format === 'function') ? dayjsDate : null
  } catch (error) {
    console.warn('Erro ao converter data:', date, error)
    return null
  }
}

import { 
  UploadOutlined, 
  FileTextOutlined, 
  EditOutlined, 
  SendOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  UserOutlined,
  TruckOutlined,
  DollarOutlined,
  FileSearchOutlined,
  BankOutlined
} from '@ant-design/icons'
import API_ENDPOINTS from '@/lib/api'

const { Title, Text, Paragraph } = Typography
const { Option } = Select
const { TextArea } = Input
const { Panel } = Collapse

interface CteWizardProps {
  visible: boolean
  onClose: () => void
}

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

const CteWizard: React.FC<CteWizardProps> = ({ visible, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [progressText, setProgressText] = useState('')
  const [uploadedCte, setUploadedCte] = useState<CteData | null>(null)
  const [xmlFile, setXmlFile] = useState<any>(null)
  const [comprehensiveData, setComprehensiveData] = useState<any>(null)
  const [componentesPrestacao, setComponentesPrestacao] = useState<any[]>([])
  const [valorTotalPrestacao, setValorTotalPrestacao] = useState(0)
  const [valorIcms, setValorIcms] = useState(0)
  const [validationErrors, setValidationErrors] = useState<{ [fieldPath: string]: string }>({})
  const [focusReference, setFocusReference] = useState<string | null>(null)
  const [cancelJustification, setCancelJustification] = useState('')
  const [eventType, setEventType] = useState('cce')
  const [eventDescription, setEventDescription] = useState('')
  const [actionLoading, setActionLoading] = useState<'cancel' | 'event' | null>(null)

  const resetWizardState = () => {
    setCurrentStep(0)
    setLoading(false)
    setProgress(0)
    setProgressText('')
    setXmlFile(null)
    setUploadedCte(null)
    setComprehensiveData(null)
    setComponentesPrestacao([])
    setValorTotalPrestacao(0)
    setValorIcms(0)
    setValidationErrors({})
    setFocusReference(null)
    setCancelJustification('')
    setEventDescription('')
    setEventType('cce')
    setActionLoading(null)
    form.resetFields()
  }

  const handleClose = () => {
    setValidationErrors({})
    const hasUnsavedData = uploadedCte || xmlFile || form.getFieldsValue().dataEmissao

    const executeClose = () => {
      resetWizardState()
      onClose()
    }

    if (hasUnsavedData) {
      Modal.confirm({
        title: 'Confirmar cancelamento',
        content:
          'Você tem dados não salvos. Tem certeza que deseja cancelar? Todo o progresso será perdido.',
        okText: 'Sim, cancelar',
        cancelText: 'Continuar editando',
        onOk: executeClose,
      })
    } else {
      executeClose()
    }
  }

  const steps = [
    {
      title: 'Upload XML',
      icon: <UploadOutlined />
    },
    {
      title: 'Dados Básicos',
      icon: <FileTextOutlined />
    },
    {
      title: 'Prestações',
      icon: <DollarOutlined />
    },
    {
      title: 'Impostos',
      icon: <BankOutlined />
    },
    {
      title: 'Resumo e Emissão',
      icon: <SendOutlined />
    }
  ]

  const eventOptions = [
    { label: 'Carta de Correção (CCE)', value: 'cce' },
    { label: 'EPEC', value: 'epec' },
    { label: 'Cancelamento por substituição', value: 'cancelamento-substituicao' },
  ]

  const handleUpload = async (file: any) => {
    setXmlFile(file)
    setLoading(true)
    setProgress(20)
    setProgressText('Processando XML...')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await authorizedFetch(API_ENDPOINTS.CTE_UPLOAD, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Erro ao processar XML')
      }

      const data = await response.json()
      
      // Buscar CT-e completa usando o ID retornado
      const cteId = data.cte.idCte
      const fullCteResponse = await authorizedFetch(`${API_ENDPOINTS.CTE_DETALHES.replace('{id}', cteId)}`)
      
      if (!fullCteResponse.ok) {
        throw new Error('Erro ao buscar CT-e completa')
      }
      
      const fullCteData = await fullCteResponse.json()
      setUploadedCte(fullCteData.cte)
      setComprehensiveData(fullCteData)
      setComponentesPrestacao(fullCteData.componentesPrestacao || [])
      setValorTotalPrestacao(fullCteData.prestacao?.valorTotalPrestacao || 0)
      setValorIcms(fullCteData.impostos?.valorIcms || 0)
      setFocusReference(
        fullCteData.cte?.reference ||
          fullCteData.cte?.chaveAcessoCte ||
          fullCteData.cte?.numeroCte?.toString() ||
          cteId,
      )
      
      // Preencher formulário com dados da CT-e completa
      const cteData = {
        numero: fullCteData.cte.numeroCte?.toString(),
        serie: fullCteData.cte.serieCte,
        chaveAcesso: fullCteData.cte.chaveAcessoCte,
        tipoCte: fullCteData.cte.tipoCte,
        naturezaOperacao: fullCteData.cte.naturezaOperacao,
        cfop: fullCteData.cte.cfop,
        modal: fullCteData.cte.modal,
        valorTotal: fullCteData.cte.valorTotal,
        valorReceber: fullCteData.cte.valorReceber,
        valorImposto: fullCteData.cte.valorImposto,
        valorCarga: fullCteData.cte.valorCarga,
        pesoBruto: fullCteData.cte.pesoBruto,
        pesoLiquido: fullCteData.cte.pesoLiquido,
        quantidadeVolumes: fullCteData.cte.quantidadeVolumes,
        especieVolumes: fullCteData.cte.especieVolumes,
        marcaVolumes: fullCteData.cte.marcaVolumes,
        observacoes: fullCteData.cte.observacoes,
        // Dados de origem
        codigoMunicipioOrigem: fullCteData.cte.codigoMunicipioOrigem,
        nomeMunicipioOrigem: fullCteData.cte.nomeMunicipioOrigem,
        ufOrigem: fullCteData.cte.ufOrigem,
        // Dados de destino
        codigoMunicipioDestino: fullCteData.cte.codigoMunicipioDestino,
        nomeMunicipioDestino: fullCteData.cte.nomeMunicipioDestino,
        ufDestino: fullCteData.cte.ufDestino,
        // Dados de coleta
        codigoMunicipioColeta: fullCteData.cte.codigoMunicipioColeta,
        nomeMunicipioColeta: fullCteData.cte.nomeMunicipioColeta,
        ufColeta: fullCteData.cte.ufColeta,
        cepColeta: fullCteData.cte.cepColeta,
        logradouroColeta: fullCteData.cte.logradouroColeta,
        numeroColeta: fullCteData.cte.numeroColeta,
        complementoColeta: fullCteData.cte.complementoColeta,
        bairroColeta: fullCteData.cte.bairroColeta,
        // Dados de entrega
        codigoMunicipioEntrega: fullCteData.cte.codigoMunicipioEntrega,
        nomeMunicipioEntrega: fullCteData.cte.nomeMunicipioEntrega,
        ufEntrega: fullCteData.cte.ufEntrega,
        cepEntrega: fullCteData.cte.cepEntrega,
        logradouroEntrega: fullCteData.cte.logradouroEntrega,
        numeroEntrega: fullCteData.cte.numeroEntrega,
        complementoEntrega: fullCteData.cte.complementoEntrega,
        bairroEntrega: fullCteData.cte.bairroEntrega,
        // Dados de redespacho
        codigoMunicipioRedespacho: fullCteData.cte.codigoMunicipioRedespacho,
        nomeMunicipioRedespacho: fullCteData.cte.nomeMunicipioRedespacho,
        ufRedespacho: fullCteData.cte.ufRedespacho,
        // Dados do emitente
        emitenteNome: fullCteData.emitente?.nomeEmitente,
        emitenteCnpj: fullCteData.emitente?.cnpjEmitente,
        emitenteIe: fullCteData.emitente?.ieEmitente,
        emitenteLogradouro: fullCteData.emitente?.logradouroEmitente,
        emitenteNumero: fullCteData.emitente?.numeroEmitente,
        emitenteBairro: fullCteData.emitente?.bairroEmitente,
        emitenteMunicipio: fullCteData.emitente?.municipioEmitente,
        emitenteUf: fullCteData.emitente?.ufEmitente,
        emitenteCep: fullCteData.emitente?.cepEmitente,
        // Dados do remetente
        remetenteNome: fullCteData.remetente?.nomeRazaoSocial,
        remetenteCnpj: fullCteData.remetente?.cnpj,
        remetenteIe: fullCteData.remetente?.ie,
        remetenteLogradouro: fullCteData.remetente?.logradouro,
        remetenteNumero: fullCteData.remetente?.numero,
        remetenteBairro: fullCteData.remetente?.bairro,
        remetenteMunicipio: fullCteData.remetente?.nomeMunicipio,
        remetenteUf: fullCteData.remetente?.uf,
        remetenteCep: fullCteData.remetente?.cep,
        // Dados do destinatário
        destinatarioNome: fullCteData.destinatario?.nomeRazaoSocial,
        destinatarioCnpj: fullCteData.destinatario?.cnpj,
        destinatarioIe: fullCteData.destinatario?.ie,
        destinatarioLogradouro: fullCteData.destinatario?.logradouro,
        destinatarioNumero: fullCteData.destinatario?.numero,
        destinatarioBairro: fullCteData.destinatario?.bairro,
        destinatarioMunicipio: fullCteData.destinatario?.nomeMunicipio,
        destinatarioUf: fullCteData.destinatario?.uf,
        destinatarioCep: fullCteData.destinatario?.cep,
        // Dados adicionais
        produtoPredominante: fullCteData.carga?.produtoPredominante,
        valorCargaAverbada: fullCteData.carga?.valorCargaAverbada,
        tipoServico: fullCteData.cte.tipoServico,
        // Dados de fluxos
        aeroportoOrigem: fullCteData.fluxos?.[0]?.aeroportoOrigem,
        aeroportoDestino: fullCteData.fluxos?.[0]?.aeroportoDestino,
        observacoesFluxo: fullCteData.fluxos?.[0]?.observacoes,
        // Dados de documentos anexos
        tipoDocumento: fullCteData.documentosAnexos?.[0]?.tipoDocumento,
        chaveDocumento: fullCteData.documentosAnexos?.[0]?.chaveDocumento,
        // Dados de valores
        valorTotalTributos: fullCteData.impostos?.valorTotalTributos,
        // Dados de identificação
        modeloDocumento: fullCteData.cte.modeloDocumento,
        dataPrevistaEntrega: fullCteData.cte.dataPrevistaEntrega
      }

      // Preencher formulário incluindo a data como string
      const dataEmissao = safeDayjs(fullCteData.cte.dataEmissaoCte)
      const dataFormatada = dataEmissao ? dataEmissao.format('DD/MM/YYYY') : ''
      console.log('Data original do banco:', fullCteData.cte.dataEmissaoCte)
      console.log('Data convertida:', dataEmissao)
      console.log('Data formatada para exibição:', dataFormatada)
      
      form.setFieldsValue({
        ...cteData,
        dataEmissao: dataFormatada
      })

      setProgress(100)
      setProgressText('XML processado com sucesso!')
      message.success('CT-e carregada com sucesso!')
      setCurrentStep(1)
    } catch (error) {
      console.error('Erro no upload:', error)
      message.error('Erro ao processar XML')
    } finally {
      setLoading(false)
    }
  }

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      // Validar dados do step atual antes de avançar
      let isValid = true;
      
      if (currentStep === 1) { // Dados Básicos
        isValid = await validateBasicData();
      }
      // Adicionar validações para outros steps aqui
      
      if (isValid) {
        setCurrentStep(currentStep + 1);
      }
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setProgress(30)
      setProgressText('Validando dados...')

      const values = await form.validateFields()
      
      setProgress(60)
      setProgressText('Enviando para SEFAZ...')

      const response = await authorizedFetch(API_ENDPOINTS.CTE_ISSUE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(values)
      })

      if (!response.ok) {
        throw new Error('Erro ao emitir CT-e')
      }

      setProgress(100)
      setProgressText('CT-e emitida com sucesso!')
      message.success('CT-e emitida com sucesso!')

      setTimeout(() => {
        resetWizardState()
        onClose()
      }, 2000)

    } catch (error) {
      console.error('Erro na emissão:', error)
      message.error('Erro ao emitir CT-e')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelCte = async () => {
    if (!focusReference) {
      message.warning('Carregue uma CT-e para obter a referência de cancelamento.')
      return
    }
    if (!cancelJustification.trim()) {
      message.warning('Informe a justificativa do cancelamento.')
      return
    }

    setActionLoading('cancel')
    try {
      const endpoint = API_ENDPOINTS.CTE_CANCEL.replace('{ref}', encodeURIComponent(focusReference))
      const response = await authorizedFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ justification: cancelJustification.trim() }),
      })

      if (!response.ok) {
        throw new Error(`Erro ao cancelar: ${response.status}`)
      }

      message.success('Cancelamento enviado com sucesso.')
      setCancelJustification('')
    } catch (error) {
      console.error('Erro no cancelamento de CT-e', error)
      message.error('Erro ao cancelar CT-e.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleComplementaryEvent = async () => {
    if (!focusReference) {
      message.warning('Carregue uma CT-e para registrar o evento complementar.')
      return
    }
    if (!eventDescription.trim()) {
      message.warning('Descreva o evento complementar.')
      return
    }

    setActionLoading('event')
    try {
      const endpoint = API_ENDPOINTS.CTE_EVENT.replace('{ref}', encodeURIComponent(focusReference)).replace(
        '{event}',
        encodeURIComponent(eventType),
      )
      const response = await authorizedFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: eventDescription.trim() }),
      })

      if (!response.ok) {
        throw new Error(`Erro ao registrar evento: ${response.status}`)
      }

      message.success('Evento complementar enviado com sucesso.')
      setEventDescription('')
    } catch (error) {
      console.error('Erro ao enviar evento complementar', error)
      message.error('Erro ao enviar evento complementar.')
    } finally {
      setActionLoading(null)
    }
  }

  const renderUploadStep = () => (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <Title level={3}>Upload do XML da CT-e Original</Title>
      <Paragraph>
        Faça upload do arquivo XML de uma CT-e existente para usar como base para emitir uma nova CT-e.
      </Paragraph>
      
      <Upload.Dragger
        accept=".xml"
        beforeUpload={handleUpload}
        showUploadList={false}
        disabled={loading}
        style={{ margin: '20px 0' }}
      >
        <p className="ant-upload-drag-icon">
          <UploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />
        </p>
        <p className="ant-upload-text">
          Clique ou arraste o arquivo XML aqui
        </p>
        <p className="ant-upload-hint">
          Apenas arquivos .xml são aceitos
        </p>
      </Upload.Dragger>

      {loading && (
        <div style={{ marginTop: '20px' }}>
          <Progress percent={progress} status="active" />
          <Text type="secondary">{progressText}</Text>
        </div>
      )}

      {uploadedCte && (
        <Alert
          message="CT-e carregada com sucesso!"
          description={`CT-e ${uploadedCte.numeroCte} da série ${uploadedCte.serieCte} carregada. Clique em "Próximo" para revisar os dados.`}
          type="success"
          showIcon
          style={{ marginTop: '20px' }}
        />
      )}
    </div>
  )

  const validateBasicData = async () => {
    try {
      // Inclui valores não registrados em Form.Item (inputs controlados no step)
      const formValues = form.getFieldsValue(true);
      
      // Validar dados básicos
      const basicDataValidation = {
        fieldPath: 'dadosBasicos',
        naturezaOperacao: formValues.naturezaOperacao || '',
        cfop: formValues.cfop || '',
        modal: formValues.modal || '',
        produtoPredominante: formValues.produtoPredominante || '',
        especieVolumes: formValues.especieVolumes || '',
        marcaVolumes: formValues.marcaVolumes || '',
        observacoes: formValues.observacoes || ''
      };

      console.log('Validando dados básicos:', basicDataValidation);
      const basicDataResult = await validationService.validateBasicData(basicDataValidation);
      
      if (!basicDataResult.valid) {
        console.error('Erros de validação nos dados básicos:', basicDataResult.errors);
        
        // Mapear erros para fieldPaths
        const errors: { [fieldPath: string]: string } = {};
        if (basicDataResult.errors) {
          basicDataResult.errors.forEach(error => {
            errors[error.fieldPath] = error.message;
          });
        }
        setValidationErrors(errors);
        
        message.error('Dados básicos inválidos. Verifique os campos destacados.');
        return false;
      }

      // Validar participantes
      const participants = [
        {
          fieldPath: 'emitente',
          nomeRazaoSocial: formValues.emitenteNome || '',
          cnpj: formValues.emitenteCnpj || '',
          ie: formValues.emitenteIe || '',
          logradouro: formValues.emitenteLogradouro || '',
          numero: formValues.emitenteNumero || '',
          bairro: formValues.emitenteBairro || '',
          municipio: formValues.emitenteMunicipio || '',
          uf: formValues.emitenteUf || '',
          cep: formValues.emitenteCep || '',
          complemento: formValues.emitenteComplemento || '',
          telefone: formValues.emitenteTelefone || '',
          email: formValues.emitenteEmail || ''
        },
        {
          fieldPath: 'remetente',
          nomeRazaoSocial: formValues.remetenteNome || '',
          cnpj: formValues.remetenteCnpj || '',
          ie: formValues.remetenteIe || '',
          logradouro: formValues.remetenteLogradouro || '',
          numero: formValues.remetenteNumero || '',
          bairro: formValues.remetenteBairro || '',
          municipio: formValues.remetenteMunicipio || '',
          uf: formValues.remetenteUf || '',
          cep: formValues.remetenteCep || '',
          complemento: formValues.remetenteComplemento || '',
          telefone: formValues.remetenteTelefone || '',
          email: formValues.remetenteEmail || ''
        },
        {
          fieldPath: 'destinatario',
          nomeRazaoSocial: formValues.destinatarioNome || '',
          cnpj: formValues.destinatarioCnpj || '',
          ie: formValues.destinatarioIe || '',
          logradouro: formValues.destinatarioLogradouro || '',
          numero: formValues.destinatarioNumero || '',
          bairro: formValues.destinatarioBairro || '',
          municipio: formValues.destinatarioMunicipio || '',
          uf: formValues.destinatarioUf || '',
          cep: formValues.destinatarioCep || '',
          complemento: formValues.destinatarioComplemento || '',
          telefone: formValues.destinatarioTelefone || '',
          email: formValues.destinatarioEmail || ''
        }
      ];

      for (const participant of participants) {
        const participantResult = await validationService.validateParticipant(participant);
        if (!participantResult.valid) {
          console.error('Erros de validação no participante:', participant.fieldPath, participantResult.errors);
          
          // Mapear erros do participante
          const errors: { [fieldPath: string]: string } = {};
          if (participantResult.errors) {
            participantResult.errors.forEach(error => {
              errors[error.fieldPath] = error.message;
            });
          }
          setValidationErrors(errors);
          
          message.error(`Dados do ${participant.fieldPath} inválidos. Verifique os campos destacados.`);
          return false;
        }
      }

      console.log('Validação dos dados básicos concluída com sucesso');
      setValidationErrors({}); // Limpar erros quando validação for bem-sucedida
      return true;
    } catch (error) {
      console.error('Erro na validação dos dados básicos:', error);
      message.error('Erro na validação dos dados básicos');
      return false;
    }
  };

  const renderBasicDataStep = () => {
    if (!uploadedCte) {
      return (
        <Alert
          message="Nenhuma CT-e carregada"
          description="Faça upload de uma CT-e primeiro para poder editar os dados."
          type="warning"
          showIcon
        />
      )
    }

    const handleFieldChange = (field: string, value: any) => {
      form.setFieldValue(field, value)
    }

    return (
      <CteBasicDataStep 
        key={JSON.stringify(validationErrors)}
        form={form}
        originalCte={uploadedCte}
        onFieldChange={handleFieldChange}
        validationErrors={validationErrors}
      />
    )
  }

  const renderPrestacoesStep = () => {
    if (!comprehensiveData) {
      return (
        <Alert
          message="Dados não carregados"
          description="Carregue uma CT-e primeiro para configurar as prestações."
          type="warning"
          showIcon
        />
      )
    }

    const handleFieldChange = (field: string, value: any) => {
      form.setFieldValue(field, value)
      if (field === 'valorTotalPrestacao') {
        setValorTotalPrestacao(value)
      }
    }

    return (
      <CtePrestacoesStep 
        form={form}
        comprehensiveData={comprehensiveData}
        onFieldChange={handleFieldChange}
      />
    )
  }

  const renderImpostosStep = () => {
    if (!comprehensiveData) {
      return (
        <Alert
          message="Dados não carregados"
          description="Carregue uma CT-e primeiro para configurar os impostos."
          type="warning"
          showIcon
        />
      )
    }

    const handleFieldChange = (field: string, value: any) => {
      form.setFieldValue(field, value)
      if (field === 'valorIcms') {
        setValorIcms(value)
      }
    }

    return (
      <CteImpostosStep 
        form={form}
        valorTotalPrestacao={valorTotalPrestacao}
        comprehensiveData={comprehensiveData}
        onFieldChange={handleFieldChange}
      />
    )
  }

  const renderResumoStep = () => {
    if (!uploadedCte) {
      return (
        <Alert
          message="Dados não carregados"
          description="Carregue uma CT-e primeiro para ver o resumo."
          type="warning"
          showIcon
        />
      )
    }

    const hasFocusReference = Boolean(focusReference)

    return (
      <Space direction="vertical" size={24} style={{ width: '100%' }}>
        <CteResumoStep
          form={form}
          originalCte={uploadedCte}
          valorTotalPrestacao={valorTotalPrestacao}
          valorIcms={valorIcms}
          componentes={componentesPrestacao}
          comprehensiveData={comprehensiveData}
        />

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card bordered={false} className="header-solid h-full ant-card">
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                <div>
                  <Title level={5} style={{ marginBottom: 4 }}>
                    Cancelar CT-e
                  </Title>
                  <Text type="secondary">
                    Informe o motivo do cancelamento. A solicitação será enviada imediatamente para a SEFAZ.
                  </Text>
                </div>
                <TextArea
                  rows={4}
                  placeholder="Justificativa do cancelamento"
                  value={cancelJustification}
                  onChange={(event) => setCancelJustification(event.target.value)}
                />
                <Button
                  danger
                  type="primary"
                  icon={<ExclamationCircleOutlined />}
                  onClick={handleCancelCte}
                  disabled={!hasFocusReference}
                  loading={actionLoading === 'cancel'}
                >
                  Cancelar CT-e
                </Button>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card bordered={false} className="header-solid h-full ant-card">
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                <div>
                  <Title level={5} style={{ marginBottom: 4 }}>
                    Evento complementar
                  </Title>
                  <Text type="secondary">
                    Registre eventos como CCE ou EPEC mantendo o histórico da CT-e alinhado ao tema Muse.
                  </Text>
                </div>
                <Select
                  value={eventType}
                  options={eventOptions}
                  onChange={(value) => setEventType(value)}
                  style={{ width: '100%' }}
                />
                <TextArea
                  rows={4}
                  placeholder="Detalhes do evento"
                  value={eventDescription}
                  onChange={(event) => setEventDescription(event.target.value)}
                />
                <Button
                  type="primary"
                  ghost
                  icon={<FileSearchOutlined />}
                  onClick={handleComplementaryEvent}
                  disabled={!hasFocusReference}
                  loading={actionLoading === 'event'}
                >
                  Enviar evento
                </Button>
              </Space>
            </Card>
          </Col>
        </Row>
      </Space>
    )
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderUploadStep()
      case 1:
        return renderBasicDataStep()
      case 2:
        return renderPrestacoesStep()
      case 3:
        return renderImpostosStep()
      case 4:
        return renderResumoStep()
      default:
        return null
    }
  }

  return (
    <Modal
      title="Emitir Nova CT-e"
      open={visible}
      onCancel={handleClose}
      width={1200}
      footer={null}
      destroyOnClose
    >
      <Steps current={currentStep} style={{ marginBottom: '24px' }}>
        {steps.map((step, index) => (
          <Steps.Step
            key={index}
            title={step.title}
            icon={step.icon}
          />
        ))}
      </Steps>

      <div style={{ minHeight: '400px' }}>
        {renderStepContent()}
      </div>

      <div style={{ textAlign: 'right', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
        <Space>
          <Button onClick={handleClose}>
            Fechar
          </Button>
          {currentStep > 0 && (
            <Button onClick={handlePrev} icon={<ArrowLeftOutlined />}>
              Anterior
            </Button>
          )}
          {currentStep < steps.length - 1 ? (
            <Button 
              type="primary" 
              onClick={handleNext}
              disabled={currentStep === 0 && !comprehensiveData}
              icon={<ArrowRightOutlined />}
            >
              Próximo
            </Button>
          ) : (
            <Button 
              type="primary" 
              onClick={handleSubmit}
              loading={loading}
              icon={<SendOutlined />}
            >
              Emitir CT-e
            </Button>
          )}
        </Space>
      </div>
    </Modal>
  )
}

export default CteWizard
