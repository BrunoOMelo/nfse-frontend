'use client';

import React from 'react';
import { Card, Row, Col, Typography, Space, Divider, Tag, Alert, Timeline, Statistic } from 'antd';
import { 
  SendOutlined, 
  FileTextOutlined, 
  DollarOutlined, 
  BankOutlined,
  TruckOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

interface CteResumoStepProps {
  form: any;
  originalCte: any;
  valorTotalPrestacao: number;
  valorIcms: number;
  componentes: any[];
  comprehensiveData: any;
}

const CteResumoStep: React.FC<CteResumoStepProps> = ({ 
  form, 
  originalCte, 
  valorTotalPrestacao, 
  valorIcms,
  componentes,
  comprehensiveData 
}) => {
  // Mapear os componentes de prestação do backend
  const mapComponentesFromBackend = (data: any) => {
    if (!data?.componentesPrestacao || !Array.isArray(data.componentesPrestacao)) {
      return [];
    }
    
    return data.componentesPrestacao.map((comp: any, index: number) => ({
      id: comp.idComponente || `comp_${index}`,
      nome: comp.nomeComponente || '',
      valor: comp.valorComponente || 0,
      descricao: comp.descricao || ''
    }));
  };

  // Usar dados do comprehensiveData se disponível, senão usar componentes passados
  const componentesExibicao = comprehensiveData ? mapComponentesFromBackend(comprehensiveData) : componentes;
  
  // Debug logs
  console.log('CteResumoStep - comprehensiveData:', comprehensiveData);
  console.log('CteResumoStep - componentesPrestacao:', comprehensiveData?.componentesPrestacao);
  console.log('CteResumoStep - componentesExibicao:', componentesExibicao);
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <SendOutlined style={{ color: '#1890ff' }} />
          Resumo e Confirmação
        </Title>
        <Text type="secondary">
          Revise todos os dados antes de emitir a CT-e
        </Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Status de Validação */}
        <Col span={24}>
          <Alert
            message="CT-e Pronta para Emissão"
            description="Todos os dados foram preenchidos corretamente. A CT-e pode ser emitida."
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
            style={{ marginBottom: '24px' }}
          />
        </Col>

        {/* Dados Básicos */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <FileTextOutlined style={{ color: '#1890ff' }} />
                Dados Básicos
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[16, 16]}>
              <Col span={6}>
                <Text strong>Número CT-e:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Text code>{form.getFieldValue('numero') || '-'}</Text>
                </div>
              </Col>
              <Col span={6}>
                <Text strong>Série:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Text code>{form.getFieldValue('serie') || '-'}</Text>
                </div>
              </Col>
              <Col span={6}>
                <Text strong>Data de Emissão:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Text code>{form.getFieldValue('dataEmissao') || '-'}</Text>
                </div>
              </Col>
              <Col span={6}>
                <Text strong>Modal:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Tag color="blue">{form.getFieldValue('modal') || '-'}</Tag>
                </div>
              </Col>
              <Col span={12}>
                <Text strong>Natureza da Operação:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Text>{form.getFieldValue('naturezaOperacao') || '-'}</Text>
                </div>
              </Col>
              <Col span={12}>
                <Text strong>CFOP:</Text>
                <div style={{ marginTop: '4px' }}>
                  <Text code>{form.getFieldValue('cfop') || '-'}</Text>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Localização */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <EnvironmentOutlined style={{ color: '#52c41a' }} />
                Rota de Transporte
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f6ffed', borderRadius: '8px' }}>
                  <TruckOutlined style={{ fontSize: '24px', color: '#52c41a', marginBottom: '8px' }} />
                  <div><Text strong>Origem</Text></div>
                  <div style={{ fontSize: '16px', marginTop: '4px' }}>
                    {originalCte?.nomeMunicipioOrigem} - {originalCte?.ufOrigem}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#fff7e6', borderRadius: '8px' }}>
                  <TruckOutlined style={{ fontSize: '24px', color: '#fa8c16', marginBottom: '8px' }} />
                  <div><Text strong>Destino</Text></div>
                  <div style={{ fontSize: '16px', marginTop: '4px' }}>
                    {originalCte?.nomeMunicipioDestino} - {originalCte?.ufDestino}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Prestações de Serviços */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <DollarOutlined style={{ color: '#fa8c16' }} />
                Prestações de Serviços
                <Tag color="blue">{componentesExibicao.length} serviço{componentesExibicao.length !== 1 ? 's' : ''}</Tag>
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            {componentesExibicao.length > 0 ? (
              <div>
                {componentesExibicao.map((comp: any, index: number) => (
                  <div key={comp.id} style={{ 
                    padding: '12px', 
                    background: index % 2 === 0 ? '#fafafa' : 'white',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <Text strong>{comp.nome || 'Serviço sem nome'}</Text>
                      {comp.descricao && (
                        <div>
                          <Text type="secondary" style={{ fontSize: '12px' }}>{comp.descricao}</Text>
                        </div>
                      )}
                    </div>
                    <Text strong style={{ color: '#1890ff' }}>
                      {formatCurrency(comp.valor || 0)}
                    </Text>
                  </div>
                ))}
                <Divider />
                <div style={{ textAlign: 'center', padding: '16px', background: '#f0f9ff', borderRadius: '8px' }}>
                  <Text type="secondary">Valor Total das Prestações</Text>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff', marginTop: '8px' }}>
                    {formatCurrency(valorTotalPrestacao)}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                <Text type="secondary">Nenhum serviço configurado</Text>
              </div>
            )}
          </Card>
        </Col>

        {/* Impostos */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <BankOutlined style={{ color: '#722ed1' }} />
                Cálculo de Impostos
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[16, 16]}>
              <Col span={8}>
                <Statistic
                  title="Base de Cálculo ICMS"
                  value={valorTotalPrestacao}
                  formatter={(value) => formatCurrency(Number(value))}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Alíquota ICMS"
                  value={form.getFieldValue('aliquotaIcms') || 0}
                  suffix="%"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Valor ICMS"
                  value={valorIcms}
                  formatter={(value) => formatCurrency(Number(value))}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Resumo Financeiro Final */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <DollarOutlined style={{ color: '#fa8c16' }} />
                Resumo Financeiro Final
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f0f9ff', borderRadius: '8px' }}>
                  <Text type="secondary">Valor Total das Prestações</Text>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff', marginTop: '8px' }}>
                    {formatCurrency(valorTotalPrestacao)}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#fff7e6', borderRadius: '8px' }}>
                  <Text type="secondary">Valor do ICMS</Text>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fa8c16', marginTop: '8px' }}>
                    {formatCurrency(valorIcms)}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        </Col>

        {/* Informações Importantes */}
        <Col span={24}>
          <Alert
            message="Informações Importantes"
            description={
              <div>
                <p>• A CT-e será enviada para a SEFAZ após a confirmação</p>
                <p>• O processo pode levar alguns minutos para ser processado</p>
                <p>• Você receberá uma notificação quando a emissão for concluída</p>
                <p>• Certifique-se de que todos os dados estão corretos antes de prosseguir</p>
              </div>
            }
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
          />
        </Col>
      </Row>
    </div>
  );
};

export default CteResumoStep;


