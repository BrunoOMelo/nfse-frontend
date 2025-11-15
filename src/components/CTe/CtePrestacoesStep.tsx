'use client';

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Input, InputNumber, Button, Space, Table, Tag, Tooltip, Alert, Divider } from 'antd';
import { 
  DollarOutlined, 
  PlusOutlined, 
  DeleteOutlined, 
  EditOutlined,
  InfoCircleOutlined,
  CalculatorOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

interface ComponentePrestacao {
  id: string;
  nome: string;
  valor: number;
  descricao?: string;
}

interface CtePrestacoesStepProps {
  form: any;
  comprehensiveData: any;
  onFieldChange?: (field: string, value: any) => void;
}

const CtePrestacoesStep: React.FC<CtePrestacoesStepProps> = ({ 
  form, 
  comprehensiveData, 
  onFieldChange 
}) => {
  // Mapear os dados corretamente do backend
  const mapComponentesFromBackend = (data: any): ComponentePrestacao[] => {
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

  const [componentes, setComponentes] = useState<ComponentePrestacao[]>([]);
  const [valorTotal, setValorTotal] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingComponente, setEditingComponente] = useState<Partial<ComponentePrestacao>>({});

  // Atualizar componentes quando comprehensiveData mudar
  useEffect(() => {
    if (comprehensiveData) {
      console.log('CtePrestacoesStep - comprehensiveData:', comprehensiveData);
      console.log('CtePrestacoesStep - componentesPrestacao:', comprehensiveData.componentesPrestacao);
      const mappedComponentes = mapComponentesFromBackend(comprehensiveData);
      console.log('CtePrestacoesStep - mappedComponentes:', mappedComponentes);
      setComponentes(mappedComponentes);
    }
  }, [comprehensiveData]);

  // Calcular total automaticamente
  useEffect(() => {
    const total = componentes.reduce((sum, comp) => sum + (comp.valor || 0), 0);
    setValorTotal(total);
    form.setFieldValue('valorTotalPrestacao', total);
    if (onFieldChange) {
      onFieldChange('valorTotalPrestacao', total);
    }
  }, [componentes, form, onFieldChange]);

  const handleAddComponente = () => {
    const novoComponente: ComponentePrestacao = {
      id: `comp_${Date.now()}`,
      nome: '',
      valor: 0,
      descricao: ''
    };
    setComponentes([...componentes, novoComponente]);
    setEditingId(novoComponente.id);
    setEditingComponente(novoComponente);
  };

  const handleEditComponente = (id: string) => {
    const componente = componentes.find(c => c.id === id);
    if (componente) {
      setEditingId(id);
      setEditingComponente(componente);
    }
  };

  const handleSaveComponente = () => {
    if (editingId && editingComponente.nome && editingComponente.valor !== undefined) {
      setComponentes(prev => 
        prev.map(comp => 
          comp.id === editingId 
            ? { ...comp, ...editingComponente }
            : comp
        )
      );
      setEditingId(null);
      setEditingComponente({});
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingComponente({});
  };

  const handleDeleteComponente = (id: string) => {
    setComponentes(prev => prev.filter(comp => comp.id !== id));
  };

  const handleInputChange = (field: keyof ComponentePrestacao, value: any) => {
    setEditingComponente(prev => ({ ...prev, [field]: value }));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const columns = [
    {
      title: 'Nome do Serviço',
      dataIndex: 'nome',
      key: 'nome',
      render: (text: string, record: ComponentePrestacao) => {
        if (editingId === record.id) {
          return (
            <Input
              value={editingComponente.nome}
              onChange={(e) => handleInputChange('nome', e.target.value)}
              placeholder="Nome do serviço"
            />
          );
        }
        return <Text strong>{text || 'Sem nome'}</Text>;
      },
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      render: (value: number, record: ComponentePrestacao) => {
        if (editingId === record.id) {
          return (
            <InputNumber
              value={editingComponente.valor}
              onChange={(val) => handleInputChange('valor', val)}
              placeholder="0.00"
              style={{ width: '100%' }}
              precision={2}
              formatter={(value) => `R$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => Number(value?.replace(/R\$\s?|(,*)/g, '')) || 0}
            />
          );
        }
        return <Text>{formatCurrency(value || 0)}</Text>;
      },
    },
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      render: (text: string, record: ComponentePrestacao) => {
        if (editingId === record.id) {
          return (
            <Input
              value={editingComponente.descricao}
              onChange={(e) => handleInputChange('descricao', e.target.value)}
              placeholder="Descrição opcional"
            />
          );
        }
        return <Text type="secondary">{text || '-'}</Text>;
      },
    },
    {
      title: 'Ações',
      key: 'actions',
      width: 120,
      render: (text: any, record: ComponentePrestacao) => {
        if (editingId === record.id) {
          return (
            <Space size="small">
              <Button
                type="primary"
                size="small"
                icon={<EditOutlined />}
                onClick={handleSaveComponente}
              >
                Salvar
              </Button>
              <Button
                size="small"
                onClick={handleCancelEdit}
              >
                Cancelar
              </Button>
            </Space>
          );
        }
        return (
          <Space size="small">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditComponente(record.id)}
            />
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteComponente(record.id)}
            />
          </Space>
        );
      },
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <Title level={3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
          <DollarOutlined style={{ color: '#1890ff' }} />
          Prestações de Serviços
        </Title>
        <Text type="secondary">
          Configure os serviços que compõem esta CT-e
        </Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Instruções */}
        <Col span={24}>
          <Alert
            message="Como funciona"
            description={
              <div>
                <p>• Adicione, edite ou remova os serviços prestados que compõem esta CT-e</p>
                <p>• O valor total será calculado automaticamente</p>
                <p>• Você pode modificar os serviços existentes ou criar novos</p>
              </div>
            }
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            style={{ marginBottom: '24px' }}
          />
        </Col>

        {/* Tabela de Componentes */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <CalculatorOutlined style={{ color: '#52c41a' }} />
                Componentes da Prestação
                <Tag color="blue">{componentes.length} serviço{componentes.length !== 1 ? 's' : ''}</Tag>
              </Space>
            }
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAddComponente}
              >
                Adicionar Serviço
              </Button>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Table
              columns={columns}
              dataSource={componentes}
              rowKey="id"
              pagination={false}
              size="small"
              locale={{
                emptyText: 'Nenhum serviço adicionado. Clique em "Adicionar Serviço" para começar.'
              }}
            />
          </Card>
        </Col>

        {/* Resumo de Valores */}
        <Col span={24}>
          <Card 
            title={
              <Space>
                <DollarOutlined style={{ color: '#fa8c16' }} />
                Resumo de Valores
              </Space>
            }
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f0f9ff', borderRadius: '8px' }}>
                  <Text type="secondary">Valor Total dos Serviços</Text>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff', marginTop: '8px' }}>
                    {formatCurrency(valorTotal)}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ textAlign: 'center', padding: '20px', background: '#f6ffed', borderRadius: '8px' }}>
                  <Text type="secondary">Quantidade de Serviços</Text>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a', marginTop: '8px' }}>
                    {componentes.length}
                  </div>
                </div>
              </Col>
            </Row>

            {componentes.length > 0 && (
              <>
                <Divider />
                <div style={{ textAlign: 'center' }}>
                  <Text type="secondary">
                    <InfoCircleOutlined style={{ marginRight: '8px' }} />
                    O valor total será usado como base para o cálculo dos impostos no próximo passo
                  </Text>
                </div>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CtePrestacoesStep;


