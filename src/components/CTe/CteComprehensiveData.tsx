'use client'

import React from 'react'
import { Card, Collapse, Typography, Row, Col, Space, Descriptions, Badge } from 'antd'
import { 
  UserOutlined, 
  DollarOutlined, 
  FileTextOutlined,
  TruckOutlined,
  
  CheckCircleOutlined,
  InfoCircleOutlined,
  BankOutlined,
  GlobalOutlined,
  SettingOutlined,
  FileProtectOutlined
} from '@ant-design/icons'

const { Title, Text } = Typography

interface CteComprehensiveDataProps {
  data: any
}

const CteComprehensiveData: React.FC<CteComprehensiveDataProps> = ({ data }) => {
  if (!data) {
    return (
      <Card>
        <Text type="secondary">Nenhum dado disponível</Text>
      </Card>
    )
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

  const formatDateTime = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('pt-BR')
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

  const renderValue = (value: any, formatter?: (val: any) => string) => {
    if (value === null || value === undefined || value === '') return '-'
    return formatter ? formatter(value) : value.toString()
  }

  return (
    <div style={{ padding: '20px' }}>
      <Title level={3} style={{ marginBottom: 24, textAlign: 'center' }}>
        Dados Completos da CT-e
      </Title>
      
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Informações Básicas */}
        <Card>
          <Title level={4} style={{ marginBottom: 16 }}>
            <FileTextOutlined style={{ marginRight: 8 }} />
            Informações Básicas
          </Title>
          <Descriptions column={3} size="small">
            <Descriptions.Item label="Número">{data.cte?.numeroCte || '-'}</Descriptions.Item>
            <Descriptions.Item label="Série">{data.cte?.serieCte || '-'}</Descriptions.Item>
            <Descriptions.Item label="Chave Acesso">{data.cte?.chaveAcessoCte || '-'}</Descriptions.Item>
            <Descriptions.Item label="Data Emissão">{formatDate(data.cte?.dataEmissaoCte)}</Descriptions.Item>
            <Descriptions.Item label="Modal">{data.cte?.modal || '-'}</Descriptions.Item>
            <Descriptions.Item label="Tipo CT-e">{data.cte?.tipoCte || '-'}</Descriptions.Item>
            <Descriptions.Item label="Natureza Operação">{data.cte?.naturezaOperacao || '-'}</Descriptions.Item>
            <Descriptions.Item label="CFOP">{data.cte?.cfop || '-'}</Descriptions.Item>
            <Descriptions.Item label="Valor Total">{formatCurrency(data.cte?.valorTotal)}</Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Identificação */}
        {data.identificacao && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <InfoCircleOutlined style={{ marginRight: 8 }} />
              Identificação
            </Title>
            <Descriptions column={3} size="small">
              <Descriptions.Item label="Código UF">{data.identificacao.codigoUf || '-'}</Descriptions.Item>
              <Descriptions.Item label="Código CT-e">{data.identificacao.codigoCte || '-'}</Descriptions.Item>
              <Descriptions.Item label="Tipo Impressão">{data.identificacao.tipoImpressao || '-'}</Descriptions.Item>
              <Descriptions.Item label="Tipo Emissão">{data.identificacao.tipoEmissao || '-'}</Descriptions.Item>
              <Descriptions.Item label="Código Verificador">{data.identificacao.codigoVerificador || '-'}</Descriptions.Item>
              <Descriptions.Item label="Ambiente SEFAZ">{data.identificacao.ambienteSefaz || '-'}</Descriptions.Item>
              <Descriptions.Item label="Processo Emissão">{data.identificacao.processoEmissao || '-'}</Descriptions.Item>
              <Descriptions.Item label="Versão Processo">{data.identificacao.versaoProcesso || '-'}</Descriptions.Item>
              <Descriptions.Item label="Tomador">{data.identificacao.tomador || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {/* Emitente */}
        {data.emitente && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <BankOutlined style={{ marginRight: 8 }} />
              Emitente
            </Title>
            <Descriptions column={3} size="small">
              <Descriptions.Item label="CNPJ">{data.emitente.cnpjEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="IE">{data.emitente.ieEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Nome">{data.emitente.nomeEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Fantasia">{data.emitente.fantasiaEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="CRT">{data.emitente.crtEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Logradouro">{data.emitente.logradouroEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Número">{data.emitente.numeroEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Bairro">{data.emitente.bairroEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="Município">{data.emitente.municipioEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="UF">{data.emitente.ufEmitente || '-'}</Descriptions.Item>
              <Descriptions.Item label="CEP">{data.emitente.cepEmitente || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {/* Participantes */}
        <Collapse size="large" style={{ marginBottom: 16 }}>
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
              {data.remetente && (
                <Col span={12}>
                  {renderAddress(data.remetente, "Remetente")}
                </Col>
              )}
              {data.destinatario && (
                <Col span={12}>
                  {renderAddress(data.destinatario, "Destinatário")}
                </Col>
              )}
              {data.expedidor && (
                <Col span={12}>
                  {renderAddress(data.expedidor, "Expedidor")}
                </Col>
              )}
              {data.recebedor && (
                <Col span={12}>
                  {renderAddress(data.recebedor, "Recebedor")}
                </Col>
              )}
            </Row>
          </Collapse.Panel>
        </Collapse>

        {/* Valores e Prestação */}
        <Collapse size="large" style={{ marginBottom: 16 }}>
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
                    <Descriptions.Item label="Valor Total">{formatCurrency(data.prestacao?.valorTotalPrestacao)}</Descriptions.Item>
                    <Descriptions.Item label="Valor a Receber">{formatCurrency(data.prestacao?.valorReceber)}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Title level={5}>Impostos</Title>
                  <Descriptions size="small" column={1}>
                    <Descriptions.Item label="Base ICMS">{formatCurrency(data.impostos?.valorBaseIcms)}</Descriptions.Item>
                    <Descriptions.Item label="Alíquota ICMS">{data.impostos?.aliquotaIcms ? `${data.impostos.aliquotaIcms}%` : '-'}</Descriptions.Item>
                    <Descriptions.Item label="Valor ICMS">{formatCurrency(data.impostos?.valorIcms)}</Descriptions.Item>
                    <Descriptions.Item label="Total Tributos">{formatCurrency(data.impostos?.valorTotalTributos)}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            </Row>
            
            {data.componentesPrestacao && data.componentesPrestacao.length > 0 && (
              <Card size="small" style={{ marginTop: 16 }}>
                <Title level={5}>Componentes da Prestação</Title>
                <Row gutter={[16, 8]}>
                  {data.componentesPrestacao.map((comp: any, index: number) => (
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
        </Collapse>

        {/* Carga e Transporte */}
        <Collapse size="large" style={{ marginBottom: 16 }}>
          <Collapse.Panel 
            header={
              <Space>
                <TruckOutlined />
                <Text strong>Carga e Transporte</Text>
              </Space>
            } 
            key="carga"
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card size="small">
                  <Title level={5}>Informações da Carga</Title>
                  <Descriptions size="small" column={1}>
                    <Descriptions.Item label="Valor Carga">{formatCurrency(data.cte?.valorCarga)}</Descriptions.Item>
                    <Descriptions.Item label="Peso Bruto">{data.cte?.pesoBruto ? `${data.cte.pesoBruto} kg` : '-'}</Descriptions.Item>
                    <Descriptions.Item label="Peso Líquido">{data.cte?.pesoLiquido ? `${data.cte.pesoLiquido} kg` : '-'}</Descriptions.Item>
                    <Descriptions.Item label="Quantidade Volumes">{data.cte?.quantidadeVolumes || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Espécie Volumes">{data.cte?.especieVolumes || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Marca Volumes">{data.cte?.marcaVolumes || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Title level={5}>Carga Detalhada</Title>
                  <Descriptions size="small" column={1}>
                    <Descriptions.Item label="Valor Averbado">{formatCurrency(data.carga?.valorCargaAverbada)}</Descriptions.Item>
                    <Descriptions.Item label="Produto Predominante">{data.carga?.produtoPredominante || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </Col>
            </Row>
            
            {data.quantidadesCarga && data.quantidadesCarga.length > 0 && (
              <Card size="small" style={{ marginTop: 16 }}>
                <Title level={5}>Quantidades de Carga</Title>
                <Row gutter={[16, 8]}>
                  {data.quantidadesCarga.map((qty: any, index: number) => (
                    <Col span={8} key={index}>
                      <Card size="small">
                        <Text strong>{qty.tipoMedida}</Text>
                        <br />
                        <Text type="secondary">{qty.quantidadeCarga} {qty.codigoUnidade}</Text>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            )}
          </Collapse.Panel>
        </Collapse>

        {/* Modal Aéreo */}
        {data.modalAereo && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <GlobalOutlined style={{ marginRight: 8 }} />
              Modal Aéreo
            </Title>
            <Descriptions column={3} size="small">
              <Descriptions.Item label="Número OCA">{data.modalAereo.numeroOca || '-'}</Descriptions.Item>
              <Descriptions.Item label="Classe Tarifa">{data.modalAereo.classeTarifa || '-'}</Descriptions.Item>
              <Descriptions.Item label="Valor Tarifa">{formatCurrency(data.modalAereo.valorTarifa)}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {/* Fluxos */}
        {data.fluxos && data.fluxos.length > 0 && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <GlobalOutlined style={{ marginRight: 8 }} />
              Fluxos
            </Title>
            <Row gutter={[16, 8]}>
              {data.fluxos.map((fluxo: any, index: number) => (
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
        )}

        {/* Documentos Anexos */}
        {data.documentosAnexos && data.documentosAnexos.length > 0 && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <FileProtectOutlined style={{ marginRight: 8 }} />
              Documentos Anexos
            </Title>
            <Row gutter={[16, 8]}>
              {data.documentosAnexos.map((doc: any, index: number) => (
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
        )}

        {/* Complementos */}
        {data.complementos && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <SettingOutlined style={{ marginRight: 8 }} />
              Complementos
            </Title>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="Característica Adicional">{data.complementos.caracAdicional || '-'}</Descriptions.Item>
              <Descriptions.Item label="Característica Serviço">{data.complementos.caracServico || '-'}</Descriptions.Item>
              <Descriptions.Item label="Origem Cálculo">{data.complementos.origemCalculo || '-'}</Descriptions.Item>
              <Descriptions.Item label="Destino Cálculo">{data.complementos.destinoCalculo || '-'}</Descriptions.Item>
              <Descriptions.Item label="Observação Complementar" span={2}>{data.complementos.observacaoComplementar || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {/* Protocolo */}
        {data.protocolo && (
          <Card>
            <Title level={4} style={{ marginBottom: 16 }}>
              <CheckCircleOutlined style={{ marginRight: 8 }} />
              Protocolo de Autorização
            </Title>
            <Descriptions column={3} size="small">
              <Descriptions.Item label="Número Protocolo">{data.protocolo.numeroProtocolo || '-'}</Descriptions.Item>
              <Descriptions.Item label="Data Autorização">{formatDateTime(data.protocolo.dataAutorizacao)}</Descriptions.Item>
              <Descriptions.Item label="Status Código">{data.protocolo.statusSefazCodigo || '-'}</Descriptions.Item>
              <Descriptions.Item label="Status Motivo" span={3}>{data.protocolo.statusSefazMotivo || '-'}</Descriptions.Item>
            </Descriptions>
          </Card>
        )}

        {/* Metadados */}
        <Card size="small" style={{ backgroundColor: '#fafafa' }}>
          <Title level={5} style={{ marginBottom: 12 }}>Metadados da Extração</Title>
          <Descriptions size="small" column={3}>
            <Descriptions.Item label="XML Disponível">{data.xmlDisponivel ? 'Sim' : 'Não'}</Descriptions.Item>
            <Descriptions.Item label="Elemento Raiz">{data.xmlRoot || '-'}</Descriptions.Item>
            <Descriptions.Item label="Total Campos">{data.totalCamposExtraidos || '-'}</Descriptions.Item>
            <Descriptions.Item label="Data Extração">{formatDateTime(data.timestampExtracao)}</Descriptions.Item>
          </Descriptions>
        </Card>
      </Space>
    </div>
  )
}

export default CteComprehensiveData
