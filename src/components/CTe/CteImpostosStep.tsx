'use client';

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, InputNumber, Space, Alert, Divider, Tag, Tooltip } from 'antd';
import { 
  BankOutlined, 
  CalculatorOutlined,
  InfoCircleOutlined,
  DollarOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface CteImpostosStepProps {
  form: any;
  valorTotalPrestacao: number;
  comprehensiveData: any;
  onFieldChange?: (field: string, value: any) => void;
}

const CteImpostosStep: React.FC<CteImpostosStepProps> = ({ 
  form, 
  valorTotalPrestacao, 
  comprehensiveData,
  onFieldChange 
}) => {
  // Inicializar com dados do backend se disponíveis
  const initialBaseCalculo = comprehensiveData?.impostos?.valorBaseIcms || comprehensiveData?.icms?.valorBaseCalculo || valorTotalPrestacao;
  const initialAliquota = comprehensiveData?.impostos?.aliquotaIcms || comprehensiveData?.icms?.aliquotaIcms || 0;
  const initialValorIcms = comprehensiveData?.impostos?.valorIcms || comprehensiveData?.icms?.valorIcms || 0;

  const [baseCalculo, setBaseCalculo] = useState(initialBaseCalculo);
  const [aliquota, setAliquota] = useState(initialAliquota);
  const [valorIcms, setValorIcms] = useState(initialValorIcms);

  // Atualizar valores quando comprehensiveData mudar
  useEffect(() => {
    if (comprehensiveData) {
      console.log('CteImpostosStep - comprehensiveData:', comprehensiveData);
      console.log('CteImpostosStep - impostos:', comprehensiveData.impostos);
      console.log('CteImpostosStep - icms:', comprehensiveData.icms);
      
      const newBaseCalculo = comprehensiveData?.impostos?.valorBaseIcms || comprehensiveData?.icms?.valorBaseCalculo || valorTotalPrestacao;
      const newAliquota = comprehensiveData?.impostos?.aliquotaIcms || comprehensiveData?.icms?.aliquotaIcms || 0;
      const newValorIcms = comprehensiveData?.impostos?.valorIcms || comprehensiveData?.icms?.valorIcms || 0;
      
      setBaseCalculo(newBaseCalculo);
      setAliquota(newAliquota);
      setValorIcms(newValorIcms);
    }
  }, [comprehensiveData, valorTotalPrestacao]);

  // Calcular ICMS automaticamente
  useEffect(() => {
    const icms = (baseCalculo * aliquota) / 100;
    const icmsArredondado = Math.round(icms * 100) / 100;
    setValorIcms(icmsArredondado);
    
    // Atualizar formulário
    form.setFieldValue('valorBaseIcms', baseCalculo);
    form.setFieldValue('aliquotaIcms', aliquota);
    form.setFieldValue('valorIcms', icmsArredondado);
    
    if (onFieldChange) {
      onFieldChange('valorBaseIcms', baseCalculo);
      onFieldChange('aliquotaIcms', aliquota);
      onFieldChange('valorIcms', icmsArredondado);
    }
  }, [baseCalculo, aliquota, form, onFieldChange]);

  const handleBaseCalculoChange = (value: number | null) => {
    setBaseCalculo(value || 0);
  };

  const handleAliquotaChange = (value: number | null) => {
    setAliquota(value || 0);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <BankOutlined style={{ color: '#1890ff' }} />
          Cálculo de Impostos
        </Title>
        <Text type="secondary">
          Configure os impostos baseados no valor total das prestações
        </Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Informações Base */}
        <Col span={24}>
          <Alert
            message="Base de Cálculo"
            description={
              <div>
                <p>A base de cálculo do ICMS é automaticamente preenchida com o valor total das prestações:</p>
                <div style={{ 
                  textAlign: 'center', 
                  padding: '16px', 
                  background: '#f0f9ff', 
                  borderRadius: '8px',
                  marginTop: '12px'
                }}>
                  <Text type="secondary">Valor Total das Prestações</Text>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff', marginTop: '4px' }}>
                    {formatCurrency(valorTotalPrestacao)}
                  </div>
                </div>
              </div>
            }
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            style={{ marginBottom: '24px' }}
          />
        </Col>

        {/* Configuração do ICMS */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <CalculatorOutlined style={{ color: '#52c41a' }} />
                Imposto sobre Circulação de Mercadorias e Serviços (ICMS)
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[24, 24]}>
              <Col span={12}>
                <div style={{ marginBottom: '16px' }}>
                  <Text strong>Base de Cálculo do ICMS</Text>
                  <Tooltip title="Valor sobre o qual será aplicada a alíquota do ICMS">
                    <InfoCircleOutlined style={{ marginLeft: '8px', color: '#1890ff' }} />
                  </Tooltip>
                  <InputNumber
                    value={baseCalculo}
                    onChange={handleBaseCalculoChange}
                    placeholder="0.00"
                    style={{ width: '100%', marginTop: '8px' }}
                    precision={2}
                    formatter={(value) => `R$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => Number(value?.replace(/R\$\s?|(,*)/g, '')) || 0}
                  />
                </div>
              </Col>
              <Col span={12}>
                <div style={{ marginBottom: '16px' }}>
                  <Text strong>Alíquota do ICMS (%)</Text>
                  <Tooltip title="Percentual da alíquota do ICMS aplicada sobre a base de cálculo">
                    <InfoCircleOutlined style={{ marginLeft: '8px', color: '#1890ff' }} />
                  </Tooltip>
                  <InputNumber
                    value={aliquota}
                    onChange={handleAliquotaChange}
                    placeholder="0.00"
                    style={{ width: '100%', marginTop: '8px' }}
                    precision={2}
                    min={0}
                    max={100}
                    formatter={(value) => `${value}%`}
                    parser={(value) => Number(value?.replace('%', '')) || 0}
                  />
                </div>
              </Col>
            </Row>

            <Divider />

            {/* Resultado do Cálculo */}
            <Row gutter={[24, 24]}>
              <Col span={8}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f0f9ff', borderRadius: '8px' }}>
                  <Text type="secondary">Base de Cálculo</Text>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1890ff', marginTop: '8px' }}>
                    {formatCurrency(baseCalculo)}
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f6ffed', borderRadius: '8px' }}>
                  <Text type="secondary">Alíquota</Text>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#52c41a', marginTop: '8px' }}>
                    {formatPercent(aliquota)}
                  </div>
                </div>
              </Col>
              <Col span={8}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#fff7e6', borderRadius: '8px' }}>
                  <Text type="secondary">Valor do ICMS</Text>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#fa8c16', marginTop: '8px' }}>
                    {formatCurrency(valorIcms)}
                  </div>
                </div>
              </Col>
            </Row>

            {/* Fórmula de Cálculo */}
            <Divider />
            <div style={{ textAlign: 'center', padding: '16px', background: '#fafafa', borderRadius: '8px' }}>
              <Text type="secondary">
                <CalculatorOutlined style={{ marginRight: '8px' }} />
                Fórmula: <Text code>ICMS = Base de Cálculo × Alíquota ÷ 100</Text>
              </Text>
              <br />
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {formatCurrency(baseCalculo)} × {aliquota}% ÷ 100 = {formatCurrency(valorIcms)}
              </Text>
            </div>
          </Card>
        </Col>

        {/* Resumo Final */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <DollarOutlined style={{ color: '#fa8c16' }} />
                Resumo Financeiro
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
      </Row>
    </div>
  );
};

export default CteImpostosStep;


