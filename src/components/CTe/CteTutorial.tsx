'use client'

import React, { useState } from 'react'
import { 
  Modal, 
  Steps, 
  Button, 
  Typography, 
  Card, 
  Space, 
  Image, 
  List, 
  Alert,
  Row,
  Col,
  Divider
} from 'antd'
import { 
  ArrowLeftOutlined, 
  ArrowRightOutlined, 
  CheckCircleOutlined,
  InfoCircleOutlined,
  ExclamationCircleOutlined,
  QuestionCircleOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'

const { Title, Text, Paragraph } = Typography

interface CteTutorialProps {
  visible: boolean
  onClose: () => void
}

const CteTutorial: React.FC<CteTutorialProps> = ({ visible, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0)

  const tutorialSteps = [
    {
      title: 'Bem-vindo ao CT-e',
      content: (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <QuestionCircleOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 24 }} />
          <Title level={3}>Tutorial do Conhecimento de Transporte Eletrônico</Title>
          <Paragraph style={{ fontSize: 16, marginBottom: 32 }}>
            Este tutorial irá guiá-lo através do processo de emissão de CT-es de forma simples e intuitiva.
          </Paragraph>
          
          <Alert
            message="O que você aprenderá:"
            description={
              <ul style={{ textAlign: 'left', margin: 0 }}>
                <li>Como importar uma CT-e existente</li>
                <li>Como editar os dados necessários</li>
                <li>Como emitir uma nova CT-e</li>
                <li>Como gerenciar suas CT-es emitidas</li>
              </ul>
            }
            type="info"
            showIcon
            style={{ textAlign: 'left' }}
          />
        </div>
      )
    },
    {
      title: 'Passo 1: Importar CT-e Original',
      content: (
        <div>
          <Title level={4}>Importar XML da CT-e Original</Title>
          <Paragraph>
            Para emitir uma nova CT-e, você precisa de uma CT-e válida como base. Siga estes passos:
          </Paragraph>
          
          <List
            size="large"
            dataSource={[
              'Clique no botão "Emitir CT-e" na tela principal',
              'Na primeira etapa, faça upload do arquivo XML de uma CT-e existente',
              'O sistema irá extrair automaticamente todos os dados relevantes',
              'Aguarde o processamento e validação do arquivo'
            ]}
            renderItem={(item, index) => (
              <List.Item>
                <Space>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text>{item}</Text>
                </Space>
              </List.Item>
            )}
          />

          <Alert
            message="Importante"
            description="O arquivo XML deve ser de uma CT-e válida e autorizada pela SEFAZ. Arquivos inválidos serão rejeitados."
            type="warning"
            showIcon
            style={{ marginTop: 16 }}
          />
        </div>
      )
    },
    {
      title: 'Passo 2: Editar Dados',
      content: (
        <div>
          <Title level={4}>Editar e Ajustar Informações</Title>
          <Paragraph>
            Após a importação, você pode editar os dados extraídos conforme necessário:
          </Paragraph>
          
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card title="Dados Básicos" size="small">
                <ul>
                  <li>Número e série</li>
                  <li>Data de emissão</li>
                  <li>Natureza da operação</li>
                  <li>Tipo de serviço</li>
                  <li>Modal de transporte</li>
                </ul>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Participantes" size="small">
                <ul>
                  <li>Dados do remetente</li>
                  <li>Dados do destinatário</li>
                  <li>Endereços completos</li>
                  <li>CNPJ/CPF</li>
                </ul>
              </Card>
            </Col>
          </Row>

          <Divider />

          <Card title="Informações da Carga" size="small">
            <ul>
              <li>Descrição da mercadoria</li>
              <li>Peso e volume</li>
              <li>Valor do frete</li>
              <li>Observações especiais</li>
            </ul>
          </Card>

          <Alert
            message="Dica"
            description="Todos os campos obrigatórios são marcados com asterisco (*). Você pode deixar os campos opcionais em branco se não se aplicarem ao seu caso."
            type="info"
            showIcon
            style={{ marginTop: 16 }}
          />
        </div>
      )
    },
    {
      title: 'Passo 3: Emitir CT-e',
      content: (
        <div>
          <Title level={4}>Confirmar e Emitir</Title>
          <Paragraph>
            Na etapa final, revise todos os dados e confirme a emissão:
          </Paragraph>
          
          <List
            size="large"
            dataSource={[
              'Revise o resumo da CT-e na tela de confirmação',
              'Verifique se todos os dados estão corretos',
              'Clique em "Emitir CT-e" para enviar para a SEFAZ',
              'Aguarde o processamento e receba a confirmação'
            ]}
            renderItem={(item, index) => (
              <List.Item>
                <Space>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text>{item}</Text>
                </Space>
              </List.Item>
            )}
          />

          <Alert
            message="Atenção"
            description="Após a confirmação, a CT-e será enviada para a SEFAZ e não poderá ser cancelada. Certifique-se de que todos os dados estão corretos antes de prosseguir."
            type="warning"
            showIcon
            style={{ marginTop: 16 }}
          />

          <Card title="Status da Emissão" size="small" style={{ marginTop: 16 }}>
            <Row gutter={[16, 8]}>
              <Col span={8}>
                <Space>
                  <ClockCircleOutlined style={{ color: '#1890ff' }} />
                  <Text>Processando</Text>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <CheckCircleOutlined style={{ color: '#52c41a' }} />
                  <Text>Emitida</Text>
                </Space>
              </Col>
              <Col span={8}>
                <Space>
                  <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />
                  <Text>Erro</Text>
                </Space>
              </Col>
            </Row>
          </Card>
        </div>
      )
    },
    {
      title: 'Gerenciar CT-es',
      content: (
        <div>
          <Title level={4}>Gerenciar suas CT-es</Title>
          <Paragraph>
            Após a emissão, você pode gerenciar suas CT-es na tela principal:
          </Paragraph>
          
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card title="Visualizar" size="small">
                <ul>
                  <li>Lista todas as CT-es emitidas</li>
                  <li>Filtros por status e data</li>
                  <li>Busca por número ou participante</li>
                  <li>Estatísticas em tempo real</li>
                </ul>
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Ações Disponíveis" size="small">
                <ul>
                  <li>Visualizar detalhes completos</li>
                  <li>Download do XML autorizado</li>
                  <li>Download do PDF para impressão</li>
                  <li>Editar dados (se permitido)</li>
                </ul>
              </Card>
            </Col>
          </Row>

          <Divider />

          <Alert
            message="Dicas Importantes"
            description={
              <ul style={{ margin: 0 }}>
                <li>Mantenha sempre backup dos XMLs autorizados</li>
                <li>Verifique regularmente o status das CT-es</li>
                <li>Em caso de erro, revise os dados e tente novamente</li>
                <li>Para dúvidas, consulte a documentação da SEFAZ</li>
              </ul>
            }
            type="info"
            showIcon
            style={{ textAlign: 'left' }}
          />
        </div>
      )
    }
  ]

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleClose = () => {
    setCurrentStep(0)
    onClose()
  }

  return (
    <Modal
      title="Tutorial CT-e"
      open={visible}
      onCancel={handleClose}
      width={900}
      footer={null}
    >
      <Steps 
        current={currentStep} 
        items={tutorialSteps.map(step => ({ title: step.title }))} 
        style={{ marginBottom: 32 }} 
      />
      
      <div style={{ minHeight: 400 }}>
        {tutorialSteps[currentStep].content}
      </div>

      <div style={{ textAlign: 'right', marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
        <Space>
          {currentStep > 0 && (
            <Button onClick={handlePrev}>
              <ArrowLeftOutlined /> Anterior
            </Button>
          )}
          
          {currentStep < tutorialSteps.length - 1 ? (
            <Button type="primary" onClick={handleNext}>
              Próximo <ArrowRightOutlined />
            </Button>
          ) : (
            <Button type="primary" onClick={handleClose}>
              <CheckCircleOutlined /> Concluir
            </Button>
          )}
        </Space>
      </div>
    </Modal>
  )
}

export default CteTutorial
