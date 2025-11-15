'use client';

import React, { useEffect, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Button,
  Card,
  Typography,
  Divider,
  InputNumber,
  message
} from 'antd';
import { Base, BaseRequest, TipoBase, TIPO_BASE_LABELS, UF_OPTIONS } from '@/types/base';
import { baseService } from '@/services/baseService';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface BaseFormProps {
  open: boolean;
  onClose: () => void;
  base?: Base | null;
  onSuccess: () => void;
}

export default function BaseForm({ open, onClose, base, onSuccess }: BaseFormProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      if (base) {
        form.setFieldsValue({
          ...base,
          cnpj: base.cnpj?.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, base, form]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      // Format CNPJ
      const cnpj = values.cnpj?.replace(/\D/g, '');
      
      const baseData: BaseRequest = {
        ...values,
        cnpj,
        ativo: values.ativo ?? true,
        pais: values.pais || 'Brasil'
      };

      if (base) {
        await baseService.updateBase(base.id, baseData);
        message.success('Base atualizada com sucesso');
      } else {
        await baseService.createBase(baseData);
        message.success('Base criada com sucesso');
      }

      onSuccess();
    } catch (error: any) {
      message.error(error.message || 'Erro ao salvar base');
    } finally {
      setLoading(false);
    }
  };

  const formatCnpj = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  };

  const formatCep = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  return (
    <Modal
       title={base ? 'Editar Base' : 'Nova Base'}
      open={open}
      onCancel={onClose}
      width={1200}
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          ativo: true,
          tipoBase: TipoBase.CENTRO_OPERACIONAL,
          pais: 'Brasil'
        }}
      >
        <Row gutter={16}>
          <Col span={24}>
            <Card title="Informações Básicas" size="small">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="identificacao"
                    label="Identificação"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Nome ou apelido da base" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="cnpj"
                    label="CNPJ"
                    rules={[
                      { required: true, message: 'Campo obrigatório' },
                      { pattern: /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, message: 'CNPJ inválido' }
                    ]}
                  >
                    <Input
                      placeholder="00.000.000/0000-00"
                      onChange={(e) => {
                        const formatted = formatCnpj(e.target.value);
                        form.setFieldValue('cnpj', formatted);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="razaoSocial"
                    label="Razão Social"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Razão social da empresa" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="nomeFantasia"
                    label="Nome Fantasia"
                  >
                    <Input placeholder="Nome fantasia da empresa" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="inscricaoEstadual"
                    label="Inscrição Estadual"
                  >
                    <Input placeholder="Inscrição estadual" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="inscricaoMunicipal"
                    label="Inscrição Municipal"
                  >
                    <Input placeholder="Inscrição municipal" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="tipoBase"
                    label="Tipo da Base"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Select placeholder="Selecione o tipo">
                      {Object.entries(TIPO_BASE_LABELS).map(([value, label]) => (
                        <Option key={value} value={value}>
                          {label}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="ativo"
                    label="Status"
                    valuePropName="checked"
                  >
                    <Select>
                      <Option value={true}>Ativo</Option>
                      <Option value={false}>Inativo</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <Card title="Dados do Responsável" size="small">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="responsavelNome"
                    label="Nome"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Nome do responsável" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="responsavelSobrenome"
                    label="Sobrenome"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Sobrenome do responsável" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="responsavelCpf"
                    label="CPF"
                  >
                    <Input
                      placeholder="000.000.000-00"
                      onChange={(e) => {
                        const formatted = formatCpf(e.target.value);
                        form.setFieldValue('responsavelCpf', formatted);
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="responsavelTelefone"
                    label="Telefone"
                  >
                    <Input placeholder="(00) 00000-0000" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="responsavelEmail"
                    label="Email"
                    rules={[{ type: 'email', message: 'Email inválido' }]}
                  >
                    <Input placeholder="email@exemplo.com" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <Card title="Endereço" size="small">
              <Row gutter={16}>
                <Col span={16}>
                  <Form.Item
                    name="logradouro"
                    label="Logradouro"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Rua, avenida, etc." />
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item
                    name="numero"
                    label="Número"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="123" />
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item
                    name="complemento"
                    label="Complemento"
                  >
                    <Input placeholder="Apto, sala, etc." />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="bairro"
                    label="Bairro"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Nome do bairro" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="municipio"
                    label="Município"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Input placeholder="Nome do município" />
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item
                    name="uf"
                    label="UF"
                    rules={[{ required: true, message: 'Campo obrigatório' }]}
                  >
                    <Select placeholder="UF">
                      {UF_OPTIONS.map(uf => (
                        <Option key={uf.value} value={uf.value}>
                          {uf.value}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item
                    name="cep"
                    label="CEP"
                    rules={[
                      { required: true, message: 'Campo obrigatório' },
                      { pattern: /^\d{5}-\d{3}$/, message: 'CEP inválido' }
                    ]}
                  >
                    <Input
                      placeholder="00000-000"
                      onChange={(e) => {
                        const formatted = formatCep(e.target.value);
                        form.setFieldValue('cep', formatted);
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="pais"
                    label="País"
                  >
                    <Input placeholder="País" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <Card title="Dados Operacionais" size="small">
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="capacidadeArmazenamento"
                    label="Capacidade de Armazenamento (m³)"
                  >
                    <InputNumber
                      placeholder="0.00"
                      style={{ width: '100%' }}
                      min={0}
                      precision={2}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="areaTotal"
                    label="Área Total (m²)"
                  >
                    <InputNumber
                      placeholder="0.00"
                      style={{ width: '100%' }}
                      min={0}
                      precision={2}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="licencaAmbiental"
                    label="Licença Ambiental"
                  >
                    <Input placeholder="Número da licença" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Divider />

        <Row gutter={16}>
          <Col span={24}>
            <Card title="Dados de Contato" size="small">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="telefonePrincipal"
                    label="Telefone Principal"
                  >
                    <Input placeholder="(00) 00000-0000" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="telefoneSecundario"
                    label="Telefone Secundário"
                  >
                    <Input placeholder="(00) 00000-0000" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="emailPrincipal"
                    label="Email Principal"
                    rules={[{ type: 'email', message: 'Email inválido' }]}
                  >
                    <Input placeholder="email@exemplo.com" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="emailSecundario"
                    label="Email Secundário"
                    rules={[{ type: 'email', message: 'Email inválido' }]}
                  >
                    <Input placeholder="email@exemplo.com" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <div style={{ textAlign: 'right', marginTop: '24px' }}>
          <Button onClick={onClose} style={{ marginRight: '8px' }}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {base ? 'Atualizar' : 'Criar'}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}

