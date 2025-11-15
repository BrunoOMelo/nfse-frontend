'use client';

import React, { useState, useEffect } from 'react';
import {
  Modal,
  Table,
  Button,
  Space,
  Input,
  Select,
  Card,
  Typography,
  message,
  Popconfirm,
  Tag,
  Row,
  Col,
  Form,
  InputNumber,
  Switch,
  Divider
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SaveOutlined,
  CloseOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { BaseConfiguration, BaseConfigurationRequest } from '@/types/base';
import { baseService } from '@/services/baseService';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface BaseConfigModalProps {
  open: boolean;
  onClose: () => void;
  baseId: string | null;
}

const CATEGORIAS = [
  'SISTEMA',
  'INTEGRACAO',
  'PREFERENCIA',
  'NOTIFICACAO',
  'SEGURANCA',
  'BACKUP',
  'OUTROS'
];

const TIPOS_DADO = [
  'STRING',
  'NUMBER',
  'BOOLEAN',
  'JSON',
  'URL',
  'EMAIL'
];

export default function BaseConfigModal({ open, onClose, baseId }: BaseConfigModalProps) {
  const [configurations, setConfigurations] = useState<BaseConfiguration[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    if (open && baseId) {
      loadConfigurations();
    }
  }, [open, baseId]);

  const loadConfigurations = async () => {
    if (!baseId) return;
    
    setLoading(true);
    try {
      const data = await baseService.getConfigurations(baseId);
      setConfigurations(data);
    } catch (error) {
      message.error('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    const newConfig: BaseConfiguration = {
      id: 'new',
      baseId: baseId!,
      chave: '',
      valor: '',
      tipoDado: 'STRING',
      descricao: '',
      categoria: 'SISTEMA',
      sensiveis: false,
      ativo: true,
      dataCriacao: new Date().toISOString(),
      usuarioCriacao: '',
      usuarioAtualizacao: ''
    };
    
    setConfigurations([newConfig, ...configurations]);
    setEditingKey('new');
    form.setFieldsValue(newConfig);
  };

  const handleEdit = (record: BaseConfiguration) => {
    setEditingKey(record.id);
    form.setFieldsValue(record);
  };

  const handleSave = async (id: string) => {
    try {
      const values = await form.validateFields();
      
      if (id === 'new') {
        const configData: BaseConfigurationRequest = {
          ...values,
          baseId: baseId!
        };
        
        const newConfig = await baseService.createConfiguration(baseId!, configData);
        setConfigurations(prev => [newConfig, ...prev.filter(c => c.id !== 'new')]);
        message.success('Configuração criada com sucesso');
      } else {
        const configData: BaseConfigurationRequest = {
          ...values,
          baseId: baseId!
        };
        
        const updatedConfig = await baseService.updateConfiguration(id, configData);
        setConfigurations(prev => 
          prev.map(c => c.id === id ? updatedConfig : c)
        );
        message.success('Configuração atualizada com sucesso');
      }
      
      setEditingKey(null);
    } catch (error: any) {
      message.error(error.message || 'Erro ao salvar configuração');
    }
  };

  const handleCancel = () => {
    setEditingKey(null);
    if (editingKey === 'new') {
      setConfigurations(prev => prev.filter(c => c.id !== 'new'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await baseService.deleteConfiguration(id);
      setConfigurations(prev => prev.filter(c => c.id !== id));
      message.success('Configuração excluída com sucesso');
    } catch (error) {
      message.error('Erro ao excluir configuração');
    }
  };

  const handleToggleStatus = async (record: BaseConfiguration) => {
    try {
      const configData: BaseConfigurationRequest = {
        ...record,
        ativo: !record.ativo
      };
      
      const updatedConfig = await baseService.updateConfiguration(record.id, configData);
      setConfigurations(prev => 
        prev.map(c => c.id === record.id ? updatedConfig : c)
      );
      message.success('Status alterado com sucesso');
    } catch (error) {
      message.error('Erro ao alterar status');
    }
  };

  const isEditing = (record: BaseConfiguration) => record.id === editingKey;

  const EditableCell = ({ editing, dataIndex, title, inputType, record, index, children, ...restProps }: any) => {
    const inputNode = inputType === 'number' ? <InputNumber /> : 
                     inputType === 'select' ? (
                       <Select>
                         {TIPOS_DADO.map(tipo => (
                           <Option key={tipo} value={tipo}>{tipo}</Option>
                         ))}
                       </Select>
                     ) : inputType === 'categoria' ? (
                       <Select>
                         {CATEGORIAS.map(cat => (
                           <Option key={cat} value={cat}>{cat}</Option>
                         ))}
                       </Select>
                     ) : inputType === 'textarea' ? <TextArea rows={2} /> : <Input />;

    return (
      <td {...restProps}>
        {editing ? (
          <Form.Item
            name={dataIndex}
            style={{ margin: 0 }}
            rules={[
              { required: true, message: `Campo obrigatório` }
            ]}
          >
            {inputNode}
          </Form.Item>
        ) : (
          children
        )}
      </td>
    );
  };

  const columns = [
    {
      title: 'Chave',
      dataIndex: 'chave',
      key: 'chave',
      editable: true,
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Valor',
      dataIndex: 'valor',
      key: 'valor',
      editable: true,
      width: 250,
      ellipsis: true,
      render: (text: string, record: BaseConfiguration) => (
        record.sensiveis ? '••••••••' : text
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'tipoDado',
      key: 'tipoDado',
      editable: true,
      width: 100,
      render: (tipo: string) => <Tag color="blue">{tipo}</Tag>,
    },
    {
      title: 'Categoria',
      dataIndex: 'categoria',
      key: 'categoria',
      editable: true,
      width: 120,
      render: (categoria: string) => <Tag color="green">{categoria}</Tag>,
    },
    {
      title: 'Descrição',
      dataIndex: 'descricao',
      key: 'descricao',
      editable: true,
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Sensível',
      dataIndex: 'sensiveis',
      key: 'sensiveis',
      editable: true,
      width: 80,
      render: (sensiveis: boolean) => (
        <Tag color={sensiveis ? 'red' : 'default'}>
          {sensiveis ? 'Sim' : 'Não'}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'ativo',
      key: 'ativo',
      width: 80,
      render: (ativo: boolean, record: BaseConfiguration) => (
        <Tag color={ativo ? 'success' : 'default'}>
          {ativo ? 'Ativo' : 'Inativo'}
        </Tag>
      ),
    },
    {
      title: 'Ações',
      key: 'actions',
      width: 150,
      render: (text: any, record: BaseConfiguration) => {
        const editing = isEditing(record);
        
        if (editing) {
          return (
            <Space size="small">
              <Button
                type="text"
                icon={<SaveOutlined />}
                size="small"
                onClick={() => handleSave(record.id)}
              />
              <Button
                type="text"
                icon={<CloseOutlined />}
                size="small"
                onClick={handleCancel}
              />
            </Space>
          );
        }
        
        return (
          <Space size="small">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(record)}
            />
            <Button
              type="text"
              icon={record.ativo ? <CloseOutlined /> : <SaveOutlined />}
              size="small"
              onClick={() => handleToggleStatus(record)}
            />
            <Popconfirm
              title="Tem certeza que deseja excluir esta configuração?"
              onConfirm={() => handleDelete(record.id)}
              okText="Sim"
              cancelText="Não"
            >
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                size="small"
              />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  const mergedColumns = columns.map((col) => {
    if (!col.editable) {
      return col;
    }

    return {
      ...col,
      onCell: (record: BaseConfiguration) => ({
        record,
        inputType: col.dataIndex === 'tipoDado' ? 'select' :
                  col.dataIndex === 'categoria' ? 'categoria' :
                  col.dataIndex === 'descricao' ? 'textarea' :
                  col.dataIndex === 'sensiveis' ? 'boolean' : 'text',
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });

  return (
    <Modal
      title="Configurações da Base"
      open={open}
      onCancel={onClose}
      width={1400}
      footer={null}
      destroyOnClose
    >
      <div style={{ marginBottom: '16px' }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={4} style={{ margin: 0 }}>
              Configurações
            </Title>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadConfigurations}
              >
                Atualizar
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
              >
                Nova Configuração
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      <Form form={form} component={false}>
        <Table
          components={{
            body: {
              cell: EditableCell,
            },
          }}
          columns={mergedColumns}
          dataSource={configurations}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1000 }}
          size="small"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} de ${total} configurações`,
          }}
        />
      </Form>
    </Modal>
  );
}

