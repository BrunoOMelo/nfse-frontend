'use client'

import React, { useEffect, useMemo, useCallback, useState } from 'react'
import { Row, Col, Progress, Layout, Card, Typography } from 'antd'
import CustomCard from '@/components/UI/CustomCard'
import AnimatedCounter from '@/components/UI/AnimatedCounter'
import {
  FileTextOutlined,
  DollarOutlined,
  UserOutlined,
  CheckCircleOutlined,
  TruckOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  WarningOutlined,
  ThunderboltOutlined,
  CarOutlined,
  ShopOutlined,
  GlobalOutlined,
  BarChartOutlined,
  TrophyOutlined,
} from '@ant-design/icons'

const { Sider, Content } = Layout
const { Title, Text } = Typography

type EstadoData = {
  nome: string
  notas: number
  valor: number
  cor: string
}

type EstadosData = {
  [key: string]: EstadoData
}

const Dashboard = () => {
  const [isMobile, setIsMobile] = useState(false)
  const [estadoSelecionado, setEstadoSelecionado] = React.useState<string | null>(null)

  // Detectar se Ã© mobile/tablet
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 1200) // Apenas desktop muito grande mostra o mapa
    }
    
    checkIsMobile()
    window.addEventListener('resize', checkIsMobile)
    
    return () => window.removeEventListener('resize', checkIsMobile)
  }, [])

  // Adicionar CSS global para forÃ§ar cores dos estados
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      /* Bloquear scroll no dashboard apenas em desktop */
      @media (min-width: 1200px) {
        body {
          overflow: hidden !important;
        }
        html {
          overflow: hidden !important;
        }
        .ant-layout {
          overflow: hidden !important;
        }
        .ant-layout-content {
          overflow: hidden !important;
        }
      }
      
      /* Permitir scroll em dispositivos menores */
      @media (max-width: 1199px) {
        body {
          overflow: auto !important;
        }
        html {
          overflow: auto !important;
        }
        .ant-layout {
          overflow: auto !important;
        }
        .ant-layout-content {
          overflow: auto !important;
        }
      }
      
      /* Permitir overflow para o card do mapa */
      .dashboard-card {
        overflow: visible !important;
      }
      .dashboard-card .ant-card-body {
        overflow: visible !important;
      }
      
      /* Permitir overflow para o sider do mapa */
      .ant-layout-sider {
        overflow: visible !important;
      }
      .ant-layout-sider:last-child {
        overflow: visible !important;
      }
      
      #brazil-map-container svg {
        background: transparent !important;
      }
      #brazil-map-container svg path {
        fill: rgb(255, 255, 255) !important;
        stroke: #d9d9d9 !important;
        stroke-width: 1 !important;
        transition: fill 0.1s ease !important;
        opacity: 1 !important;
      }
      #brazil-map-container svg path.estado-colorido {
        fill: var(--estado-cor) !important;
        stroke: #d9d9d9 !important;
        stroke-width: 1 !important;
        filter: drop-shadow(0 4px 12px rgba(114, 46, 209, 0.4)) !important;
      }
      #brazil-map-container svg path:hover {
        fill-opacity: 0.8 !important;
        transform: scale(1.02) !important;
        transition: all 0.2s ease !important;
      }
      
      /* Estilos responsivos para cards */
      @media (max-width: 767px) {
        .metric-card {
          padding: 16px 12px 8px 12px !important;
        }
        .metric-card .anticon {
          font-size: 18px !important;
        }
        .metric-card h3 {
          font-size: 14px !important;
        }
        .metric-card .metric-value {
          font-size: 20px !important;
        }
      }
      
      /* Estilos para drawer mobile */
      .mobile-map-drawer .ant-drawer-body {
        padding: 0 !important;
      }
      
      /* Scroll horizontal para tabelas em mobile */
      .mobile-scroll-container {
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      
      .mobile-scroll-container::-webkit-scrollbar {
        height: 4px;
      }
      
      .mobile-scroll-container::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 2px;
      }
      
      .mobile-scroll-container::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 2px;
      }
    `
    document.head.appendChild(style)
    
    // Garantir que o mapa inicie branco imediatamente apÃ³s o CSS ser aplicado
    const garantirMapaBrancoInicial = () => {
      const mapContainer = document.getElementById('brazil-map-container')
      if (mapContainer) {
        const svgElements = mapContainer.querySelectorAll('svg path, svg g path, path')
        svgElements.forEach(element => {
          const svgElement = element as SVGElement
          svgElement.style.fill = 'rgb(255, 255, 255)'
          svgElement.setAttribute('fill', 'rgb(255, 255, 255)')
          svgElement.style.stroke = '#d9d9d9'
          svgElement.setAttribute('stroke', '#d9d9d9')
        })
      }
    }
    
    // Executar imediatamente e tambÃ©m com intervalos para garantir
    garantirMapaBrancoInicial()
    const intervalId = setInterval(garantirMapaBrancoInicial, 100)
    
    return () => {
      clearInterval(intervalId)
      document.head.removeChild(style)
    }
  }, [])


  const topEmpresas = [
    { nome: 'LogÃ­stica Express LTDA', pacotes: 2847, faturamento: 45600, crescimento: '+12%', cor: '#52c41a' },
    { nome: 'Transportes RÃ¡pidos S/A', pacotes: 2156, faturamento: 38200, crescimento: '+8%', cor: '#1890ff' },
    { nome: 'Entregas Premium', pacotes: 1934, faturamento: 32100, crescimento: '+15%', cor: '#722ed1' },
    { nome: 'Delivery Plus', pacotes: 1678, faturamento: 28900, crescimento: '+5%', cor: '#fa8c16' },
    { nome: 'LogÃ­stica Total', pacotes: 1456, faturamento: 25600, crescimento: '+3%', cor: '#13c2c2' },
  ]

  // Estados do Brasil com dados mockados
  const estadosData: EstadosData = useMemo(() => ({
    "BRAC": { nome: "Acre", notas: 45, valor: 12000, cor: "#52c41a" },
    "BRAL": { nome: "Alagoas", notas: 78, valor: 18000, cor: "#faad14" },
    "BRAM": { nome: "Amazonas", notas: 156, valor: 35000, cor: "#1890ff" },
    "BRAP": { nome: "AmapÃ¡", notas: 23, valor: 8000, cor: "#722ed1" },
    "BRBA": { nome: "Bahia", notas: 234, valor: 55000, cor: "#ff4d4f" },
    "BRCE": { nome: "CearÃ¡", notas: 189, valor: 42000, cor: "#13c2c2" },
    "BRDF": { nome: "Distrito Federal", notas: 345, valor: 78000, cor: "#eb2f96" },
    "BRES": { nome: "EspÃ­rito Santo", notas: 123, valor: 28000, cor: "#fa8c16" },
    "BRGO": { nome: "GoiÃ¡s", notas: 198, valor: 45000, cor: "#52c41a" },
    "BRMA": { nome: "MaranhÃ£o", notas: 167, valor: 38000, cor: "#faad14" },
    "BRMG": { nome: "Minas Gerais", notas: 456, valor: 98000, cor: "#1890ff" },
    "BRMS": { nome: "Mato Grosso do Sul", notas: 134, valor: 31000, cor: "#722ed1" },
    "BRMT": { nome: "Mato Grosso", notas: 89, valor: 22000, cor: "#ff4d4f" },
    "BRPA": { nome: "ParÃ¡", notas: 178, valor: 41000, cor: "#13c2c2" },
    "BRPB": { nome: "ParaÃ­ba", notas: 67, valor: 16000, cor: "#eb2f96" },
    "BRPE": { nome: "Pernambuco", notas: 234, valor: 52000, cor: "#fa8c16" },
    "BRPI": { nome: "PiauÃ­", notas: 45, valor: 11000, cor: "#52c41a" },
    "BRPR": { nome: "ParanÃ¡", notas: 298, valor: 67000, cor: "#faad14" },
    "BRRJ": { nome: "Rio de Janeiro", notas: 567, valor: 125000, cor: "#1890ff" },
    "BRRN": { nome: "Rio Grande do Norte", notas: 89, valor: 21000, cor: "#722ed1" },
    "BRRO": { nome: "RondÃ´nia", notas: 56, valor: 13000, cor: "#ff4d4f" },
    "BRRR": { nome: "Roraima", notas: 12, valor: 3000, cor: "#13c2c2" },
    "BRRS": { nome: "Rio Grande do Sul", notas: 345, valor: 78000, cor: "#eb2f96" },
    "BRSC": { nome: "Santa Catarina", notas: 234, valor: 52000, cor: "#fa8c16" },
    "BRSE": { nome: "Sergipe", notas: 34, valor: 8000, cor: "#52c41a" },
    "BRSP": { nome: "SÃ£o Paulo", notas: 1234, valor: 280000, cor: "#1890ff" },
    "BRTO": { nome: "Tocantins", notas: 45, valor: 11000, cor: "#faad14" },
  }), [])

  // FunÃ§Ã£o para calcular a intensidade da cor baseada no volume de entregas
  const calcularIntensidadeCor = (volume: number, maxVolume: number, minVolume: number): string => {
    // Normaliza o volume entre 0 e 1
    const intensidade = (volume - minVolume) / (maxVolume - minVolume)
    
    // Escala de roxo neon ultra vibrante - efeito neon verdadeiro
    // Quanto maior o volume, mais escuro (roxo neon extremo)
    const redValue = Math.round(255 - (intensidade * 250)) // Varia de 5 a 255 (neon extremo)
    const greenValue = Math.round(255 - (intensidade * 255)) // Varia de 0 a 255
    const blueValue = Math.round(255 - (intensidade * 30)) // Varia de 225 a 255 (neon extremo)
    
    return `rgb(${redValue}, ${greenValue}, ${blueValue})`
  }

  // FunÃ§Ã£o para animar a intensidade da cor (similar aos contadores)
  const animarIntensidadeCor = useCallback((elemento: SVGElement, volumeFinal: number, maxVolume: number, minVolume: number, duracao: number = 2000) => {
    const inicio = performance.now()
    
    const animar = (timestamp: number) => {
      const progresso = Math.min((timestamp - inicio) / duracao, 1)
      
      // FunÃ§Ã£o de easing suave (ease-out)
      const easedProgress = 1 - Math.pow(1 - progresso, 3)
      
      // Calcular volume animado (de 0 atÃ© o volume final)
      const volumeAnimado = volumeFinal * easedProgress
      
      // Calcular cor baseada no volume animado usando a funÃ§Ã£o atualizada
      const intensidade = (volumeAnimado - minVolume) / (maxVolume - minVolume)
      // Usar o mesmo cÃ¡lculo da funÃ§Ã£o calcularIntensidadeCor - efeito neon verdadeiro
      const redValue = Math.round(255 - (intensidade * 250)) // Varia de 5 a 255 (neon extremo)
      const greenValue = Math.round(255 - (intensidade * 255)) // Varia de 0 a 255
      const blueValue = Math.round(255 - (intensidade * 30)) // Varia de 225 a 255 (neon extremo)
      const corAtual = `rgb(${redValue}, ${greenValue}, ${blueValue})`
      
      // Aplicar a cor
      elemento.style.fill = corAtual
      elemento.setAttribute('fill', corAtual)
      elemento.style.setProperty('--estado-cor', corAtual)
      
      if (progresso < 1) {
        requestAnimationFrame(animar)
      }
    }
    
    requestAnimationFrame(animar)
  }, [])

  // useEffect para aplicar cores aos estados do mapa baseado no volume de entregas
  useEffect(() => {
    const volumes = Object.values(estadosData).map(estado => estado.notas)
    const maxVolume = Math.max(...volumes)
    const minVolume = Math.min(...volumes)
    
    // FunÃ§Ã£o para aplicar cores aos elementos SVG
    const aplicarCores = (comAnimacao: boolean = true) => {
      // Buscar todos os elementos SVG dentro do container especÃ­fico do mapa
      const mapContainer = document.getElementById('brazil-map-container')
      if (!mapContainer) {
        console.log('Container do mapa nÃ£o encontrado')
        return
      }
      
      // Buscar por diferentes seletores SVG
      const svgElements = mapContainer.querySelectorAll('svg path, svg g path, path')
      console.log('Elementos SVG encontrados:', svgElements.length)
      
      if (svgElements.length === 0) {
        console.log('Nenhum elemento path encontrado, tentando novamente em 2 segundos...')
        setTimeout(() => aplicarCores(comAnimacao), 2000)
        return
      }
      
      // Criar um mapeamento de cores para cada estado
      const coresEstados: {[key: string]: string} = {}
      Object.entries(estadosData).forEach(([codigo, dados]) => {
        coresEstados[codigo] = calcularIntensidadeCor(dados.notas, maxVolume, minVolume)
      })
      
      // Aplicar cores aos elementos SVG
      svgElements.forEach((element, index) => {
        const svgElement = element as SVGElement
        
        // Tentar identificar o estado pelo ID, classe ou outros atributos
        let estadoIdentificado = null
        
        // Verificar ID do elemento
        if (svgElement.id) {
          Object.keys(estadosData).forEach(codigo => {
            const sigla = codigo.replace('BR', '')
            if (svgElement.id.toLowerCase().includes(sigla.toLowerCase()) ||
                svgElement.id.toLowerCase().includes(codigo.toLowerCase())) {
              estadoIdentificado = codigo
            }
          })
        }
        
        // Verificar classes CSS
        if (!estadoIdentificado && svgElement.className) {
          Object.keys(estadosData).forEach(codigo => {
            const sigla = codigo.replace('BR', '')
            if (svgElement.className.baseVal?.includes(sigla) ||
                svgElement.className.baseVal?.includes(codigo)) {
              estadoIdentificado = codigo
            }
          })
        }
        
        // Se nÃ£o conseguiu identificar, usar uma cor baseada no Ã­ndice
        if (!estadoIdentificado) {
          const estadosArray = Object.keys(estadosData)
          const estadoIndex = index % estadosArray.length
          estadoIdentificado = estadosArray[estadoIndex]
        }
        
        // Configurar propriedades bÃ¡sicas e garantir cor inicial branca
        svgElement.style.fill = 'rgb(255, 255, 255)'
        svgElement.style.stroke = '#d9d9d9'
        svgElement.style.strokeWidth = '1'
        svgElement.setAttribute('fill', 'rgb(255, 255, 255)')
        svgElement.setAttribute('stroke', '#d9d9d9')
        svgElement.setAttribute('stroke-width', '1')
        
        // Adicionar classe CSS personalizada
        svgElement.classList.add('estado-colorido')
        
        // Obter dados do estado e cor final baseada no volume de entregas
        const dadosEstado = estadosData[estadoIdentificado]
        const corFinal = coresEstados[estadoIdentificado] || '#f0f0f0'
        
        if (comAnimacao) {
          // Calcular delay escalonado para criar efeito de onda
          const delay = index * 100 // 100ms entre cada estado
          
          // Iniciar animaÃ§Ã£o apÃ³s o delay
          setTimeout(() => {
            animarIntensidadeCor(svgElement, dadosEstado.notas, maxVolume, minVolume, 2000) // 2 segundos de animaÃ§Ã£o
          }, delay)
          
          console.log(`Elemento ${index}: animando intensidade para ${dadosEstado.notas} entregas (${estadoIdentificado}) com delay de ${delay}ms`)
        } else {
          // Aplicar cor diretamente sem animaÃ§Ã£o
          svgElement.style.fill = corFinal
          svgElement.setAttribute('fill', corFinal)
          svgElement.style.setProperty('--estado-cor', corFinal)
        }
      })
      
      // AnimaÃ§Ã£o aplicada com sucesso
    }
    
    // Aplicar cores apÃ³s um delay para garantir que o mapa foi totalmente renderizado
    const timeoutId = setTimeout(aplicarCores, 2000)
    
    // Reaplicar cores quando necessÃ¡rio (sem animaÃ§Ã£o para evitar conflitos)
    const mapContainer = document.getElementById('brazil-map-container')
    if (mapContainer) {
      mapContainer.addEventListener('click', () => aplicarCores(false))
      mapContainer.addEventListener('mouseover', () => aplicarCores(false))
    }
    
    return () => {
      clearTimeout(timeoutId)
      if (mapContainer) {
        mapContainer.removeEventListener('click', () => aplicarCores(false))
        mapContainer.removeEventListener('mouseover', () => aplicarCores(false))
      }
    }
  }, [estadosData, animarIntensidadeCor])

  const mapHighlights = useMemo(() => (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        id="brazil-map-container"
        style={{
          width: '100%',
          height: isMobile ? 320 : 420,
          borderRadius: '16px',
          background: '#f5f5f5',
          border: '1px solid #e0e0e0',
        }}
      />
      {/* Cards Top 3 Estados */}
      <div style={{ marginTop: '24px', width: '100%' }}>
        {Object.entries(estadosData)
          .sort(([, a], [, b]) => b.notas - a.notas)
          .slice(0, 3)
          .map(([codigo, dados], index) => (
            <CustomCard
              key={codigo}
              style={{
                minHeight: isMobile ? '90px' : '100px',
                marginBottom: index < 2 ? '12px' : '0px',
              }}
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : '#cd7f32',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '12px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      color: '#fff',
                    }}
                  >
                    {index + 1}
                  </div>
                  <span style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: '600' }}>
                    {dados.nome}
                  </span>
                </div>
              }
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>Volume de Entregas</div>
                  <div style={{ fontSize: isMobile ? '20px' : '24px', fontWeight: '700', color: '#262626' }}>
                    {dados.notas.toLocaleString('pt-BR')}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>Faturamento</div>
                  <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: '600', color: '#52c41a' }}>
                    R$ {dados.valor.toLocaleString('pt-BR')}
                  </div>
                </div>
              </div>
            </CustomCard>
          ))}
      </div>

      {/* Informacoes do Estado Selecionado */}
      {estadoSelecionado && estadosData[estadoSelecionado] && (
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            background: '#fff',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(0, 0, 0, 0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: estadosData[estadoSelecionado].cor,
                marginRight: '8px',
              }}
            />
            <Title level={5} style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#262626' }}>
              {estadosData[estadoSelecionado].nome}
            </Title>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>Notas Emitidas</div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#262626' }}>
                {estadosData[estadoSelecionado].notas.toLocaleString('pt-BR')}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>Faturamento</div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#262626' }}>
                R$ {estadosData[estadoSelecionado].valor.toLocaleString('pt-BR')}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  ), [estadoSelecionado, estadosData, isMobile])

  return (
    <Layout style={{ background: 'transparent', minHeight: '100vh' }}>
      {/* ConteÃºdo Principal */}
      <Content style={{ 
        padding: isMobile ? '0 16px 20px 16px' : '0 20px 20px 0'
      }}>
        <div>
          {/* Cards de MÃ©tricas - Estilo Muse */}
          <Row gutter={[isMobile ? 12 : 16, isMobile ? 12 : 16]}>
            <Col xs={24} sm={12} lg={6}>
              <div className="metric-card" style={{
                background: '#fff',
                borderRadius: '12px',
                padding: isMobile ? '12px 10px 6px 10px' : '16px 12px 8px 12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: 'auto',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                overflow: 'visible',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)',
                    flexShrink: 0
                  }}>
                    <FileTextOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: '600', color: '#262626', marginBottom: '2px', lineHeight: '1.2' }}>
                        Total de Notas
                </div>
                      <div style={{ fontSize: isMobile ? '22px' : '24px', fontWeight: '700', color: '#262626', lineHeight: '1.1' }}>
                    <AnimatedCounter end={1128} />
                    </div>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col xs={24} sm={12} lg={6}>
              <div className="metric-card" style={{
                background: '#fff',
                borderRadius: '12px',
                padding: isMobile ? '12px 10px 6px 10px' : '16px 12px 8px 12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: 'auto',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                overflow: 'visible',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 6px 16px rgba(82, 196, 26, 0.4)',
                    flexShrink: 0
                  }}>
                    <DollarOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: '600', color: '#262626', marginBottom: '2px', lineHeight: '1.2' }}>
                        Faturamento Mensal
                </div>
                      <div style={{ fontSize: isMobile ? '22px' : '24px', fontWeight: '700', color: '#262626', lineHeight: '1.1' }}>
                    <AnimatedCounter end={125000} prefix="R$ " suffix="K" />
                    </div>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col xs={24} sm={12} lg={6}>
              <div className="metric-card" style={{
                background: '#fff',
                borderRadius: '12px',
                padding: isMobile ? '12px 10px 6px 10px' : '16px 12px 8px 12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: 'auto',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                overflow: 'visible',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 6px 16px rgba(114, 46, 209, 0.4)',
                    flexShrink: 0
                  }}>
                    <UserOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: '600', color: '#262626', marginBottom: '2px', lineHeight: '1.2' }}>
                        Clientes Ativos
                </div>
                      <div style={{ fontSize: isMobile ? '22px' : '24px', fontWeight: '700', color: '#262626', lineHeight: '1.1' }}>
                    <AnimatedCounter end={89} />
                    </div>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col xs={24} sm={12} lg={6}>
              <div className="metric-card" style={{
                background: '#fff',
                borderRadius: '12px',
                padding: isMobile ? '12px 10px 6px 10px' : '16px 12px 8px 12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: 'auto',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                overflow: 'visible',
                display: 'flex',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', height: '100%' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #13c2c2 0%, #36cfc9 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 6px 16px rgba(19, 194, 194, 0.4)',
                    flexShrink: 0
                  }}>
                    <CheckCircleOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: isMobile ? '14px' : '16px', fontWeight: '600', color: '#262626', marginBottom: '2px', lineHeight: '1.2' }}>
                        Taxa de Sucesso
                </div>
                      <div style={{ fontSize: isMobile ? '22px' : '24px', fontWeight: '700', color: '#262626', lineHeight: '1.1' }}>
                    <AnimatedCounter end={94.5} suffix="%" />
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {mapHighlights}

          {/* Indicadores de Performance LogÃ­stica */}
          <Row gutter={[isMobile ? 12 : 16, isMobile ? 12 : 16]}>
            <Col xs={24} lg={8}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: '100%'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #fa8c16 0%, #ffa940 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(250, 140, 22, 0.3)'
                  }}>
                    <TruckOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '600', color: '#262626', marginBottom: '4px' }}>
                      Entregas em TrÃ¢nsito
                    </div>
                    <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#fa8c16' }}>
                      <AnimatedCounter end={47} />
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Entregues Hoje</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#52c41a' }}>23</span>
                  </div>
                  <Progress 
                    percent={68} 
                    strokeColor="#52c41a" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Em Rota</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#fa8c16' }}>18</span>
                  </div>
                  <Progress 
                    percent={38} 
                    strokeColor="#fa8c16" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Aguardando</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#1890ff' }}>6</span>
                  </div>
                  <Progress 
                    percent={13} 
                    strokeColor="#1890ff" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
              </div>
            </Col>
            
            <Col xs={24} lg={8}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: '100%'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #13c2c2 0%, #36cfc9 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(19, 194, 194, 0.3)'
                  }}>
                    <ClockCircleOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '600', color: '#262626', marginBottom: '4px' }}>
                      Tempo MÃ©dio
                    </div>
                    <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#13c2c2' }}>
                      <AnimatedCounter end={2.4} suffix="h" />
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Entrega Expressa</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#52c41a' }}>1.2h</span>
                  </div>
                  <Progress 
                    percent={85} 
                    strokeColor="#52c41a" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Entrega PadrÃ£o</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#1890ff' }}>3.1h</span>
                  </div>
                  <Progress 
                    percent={65} 
                    strokeColor="#1890ff" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Entrega EconÃ´mica</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#fa8c16' }}>4.8h</span>
                  </div>
                  <Progress 
                    percent={45} 
                    strokeColor="#fa8c16" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                    size="small"
                  />
                </div>
              </div>
            </Col>
            
            <Col xs={24} lg={8}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: '100%'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(114, 46, 209, 0.3)'
                  }}>
                    <EnvironmentOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '600', color: '#262626', marginBottom: '4px' }}>
                      Cobertura Regional
                      </div>
                    <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#722ed1' }}>
                      <AnimatedCounter end={87} suffix="%" />
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Capital</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#52c41a' }}>98%</span>
                  </div>
                        <Progress
                    percent={98} 
                    strokeColor="#52c41a" 
                    trailColor="#f0f0f0"
                    showInfo={false}
                          size="small"
                  />
                      </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Interior</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#1890ff' }}>82%</span>
                  </div>
                        <Progress
                    percent={82} 
                    strokeColor="#1890ff" 
                    trailColor="#f0f0f0"
                          showInfo={false}
                          size="small"
                        />
                      </div>
                
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>Rural</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#fa8c16' }}>71%</span>
                    </div>
                  <Progress 
                    percent={71} 
                    strokeColor="#fa8c16" 
                    trailColor="#f0f0f0"
                          showInfo={false}
                    size="small"
                        />
                      </div>
                    </div>
            </Col>
          </Row>

          {/* Indicadores de Qualidade e Performance */}
          <Row gutter={[20, 20]}>
            <Col xs={24} lg={12}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: '100%'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(82, 196, 26, 0.3)'
                  }}>
                    <ThunderboltOutlined style={{ fontSize: '22px', color: '#fff' }} />
                </div>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#262626', marginBottom: '4px' }}>
                      Performance de Entrega
                    </div>
                    <div style={{ fontSize: '14px', color: '#8c8c8c' }}>
                      Indicadores de qualidade e eficiÃªncia
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                  gap: isMobile ? '16px' : '20px' 
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{
                        width: isMobile ? '28px' : '30px',
                        height: isMobile ? '28px' : '30px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <CheckCircleOutlined style={{ fontSize: isMobile ? '14px' : '15px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Taxa de Sucesso</div>
                        <div style={{ fontSize: isMobile ? '16px' : '17px', fontWeight: '700', color: '#52c41a' }}>96.8%</div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{
                        width: isMobile ? '28px' : '30px',
                        height: isMobile ? '28px' : '30px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <ClockCircleOutlined style={{ fontSize: isMobile ? '14px' : '15px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Pontualidade</div>
                        <div style={{ fontSize: isMobile ? '16px' : '17px', fontWeight: '700', color: '#1890ff' }}>94.2%</div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{
                        width: isMobile ? '28px' : '30px',
                        height: isMobile ? '28px' : '30px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #fa8c16 0%, #ffa940 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <CarOutlined style={{ fontSize: isMobile ? '14px' : '15px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Entregas/Dia</div>
                        <div style={{ fontSize: isMobile ? '16px' : '17px', fontWeight: '700', color: '#fa8c16' }}>247</div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{
                        width: isMobile ? '28px' : '30px',
                        height: isMobile ? '28px' : '30px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <ShopOutlined style={{ fontSize: isMobile ? '14px' : '15px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', color: '#8c8c8c' }}>Pontos Atendidos</div>
                        <div style={{ fontSize: isMobile ? '16px' : '17px', fontWeight: '700', color: '#722ed1' }}>1,247</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
            
            <Col xs={24} lg={12}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: '100%'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #f5222d 0%, #ff4d4f 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(245, 34, 45, 0.3)'
                  }}>
                    <WarningOutlined style={{ fontSize: isMobile ? '18px' : '20px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '15px' : '16px', fontWeight: '600', color: '#262626', marginBottom: '4px' }}>
                      Alertas e Incidentes
                    </div>
                    <div style={{ fontSize: isMobile ? '12px' : '13px', color: '#8c8c8c' }}>
                      Monitoramento em tempo real
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#f5222d',
                        marginRight: '8px'
                      }} />
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: '500' }}>Atrasos CrÃ­ticos</span>
                    </div>
                    <span style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '700', color: '#f5222d' }}>3</span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#fa8c16',
                        marginRight: '8px'
                      }} />
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: '500' }}>VeÃ­culos em ManutenÃ§Ã£o</span>
                    </div>
                    <span style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '700', color: '#fa8c16' }}>2</span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#1890ff',
                        marginRight: '8px'
                      }} />
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: '500' }}>Rotas Otimizadas</span>
                    </div>
                    <span style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '700', color: '#1890ff' }}>12</span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#52c41a',
                        marginRight: '8px'
                      }} />
                      <span style={{ fontSize: '14px', color: '#262626', fontWeight: '500' }}>Entregas ConcluÃ­das</span>
                    </div>
                    <span style={{ fontSize: isMobile ? '14px' : '15px', fontWeight: '700', color: '#52c41a' }}>1,847</span>
                  </div>
                </div>
                
                <div style={{ 
                  background: 'linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%)',
                  borderRadius: '12px',
                  padding: '20px 16px 12px 16px',
                  border: '1px solid rgba(82, 196, 26, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                    <GlobalOutlined style={{ fontSize: '16px', color: '#52c41a', marginRight: '8px' }} />
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#52c41a' }}>Status Geral</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', lineHeight: '1.4' }}>
                    Sistema operando normalmente. Todas as rotas principais ativas e monitoradas em tempo real.
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* HistÃ³rico e Rankings Multi-Tenant */}
          <Row gutter={[isMobile ? 12 : 16, isMobile ? 12 : 16]}>
            <Col xs={24} lg={16}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: isMobile ? 'auto' : '380px',
                overflow: 'hidden'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(24, 144, 255, 0.3)'
                  }}>
                    <BarChartOutlined style={{ fontSize: isMobile ? '20px' : '22px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: '600', color: '#262626', marginBottom: '2px' }}>
                      HistÃ³rico e Rankings
                    </div>
                    <div style={{ fontSize: isMobile ? '12px' : '13px', color: '#8c8c8c' }}>
                      Resumo executivo
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                  gap: isMobile ? '12px' : '16px', 
                  marginBottom: isMobile ? '16px' : '20px' 
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                      <div style={{
                        width: isMobile ? '36px' : '40px',
                        height: isMobile ? '36px' : '40px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #52c41a 0%, #73d13d 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <DollarOutlined style={{ fontSize: isMobile ? '16px' : '18px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', color: '#8c8c8c', marginBottom: '4px' }}>Faturamento Total</div>
                        <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#52c41a' }}>
                          R$ <AnimatedCounter end={1010000} />
                        </div>
                        <div style={{ fontSize: '11px', color: '#52c41a', fontWeight: '500' }}>+18.5% vs anterior</div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: isMobile ? '36px' : '40px',
                        height: isMobile ? '36px' : '40px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #1890ff 0%, #40a9ff 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: '12px'
                      }}>
                        <FileTextOutlined style={{ fontSize: isMobile ? '16px' : '18px', color: '#fff' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', color: '#8c8c8c', marginBottom: '4px' }}>Pacotes Processados</div>
                        <div style={{ fontSize: isMobile ? '20px' : '22px', fontWeight: '700', color: '#1890ff' }}>
                          <AnimatedCounter end={9794} />
                        </div>
                        <div style={{ fontSize: '11px', color: '#1890ff', fontWeight: '500' }}>+15.2% vs anterior</div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#262626', marginBottom: '16px' }}>
                      EvoluÃ§Ã£o Trimestral
                    </div>
                    <div style={{ fontSize: '13px', color: '#8c8c8c', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
                        <span style={{ fontWeight: '600', color: '#262626' }}>Abril</span>
                        <span style={{ fontWeight: '700', color: '#262626', fontSize: '14px' }}>R$ 175K</span>
                        <span style={{ fontSize: '12px', color: '#52c41a', fontWeight: '600', background: '#f6ffed', padding: '2px 6px', borderRadius: '4px' }}>+12%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '6px 0', borderBottom: '1px solid #f0f0f0' }}>
                        <span style={{ fontWeight: '600', color: '#262626' }}>Maio</span>
                        <span style={{ fontWeight: '700', color: '#262626', fontSize: '14px' }}>R$ 192K</span>
                        <span style={{ fontSize: '12px', color: '#52c41a', fontWeight: '600', background: '#f6ffed', padding: '2px 6px', borderRadius: '4px' }}>+8%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
                        <span style={{ fontWeight: '600', color: '#262626' }}>Junho</span>
                        <span style={{ fontWeight: '700', color: '#262626', fontSize: '14px' }}>R$ 218K</span>
                        <span style={{ fontSize: '12px', color: '#52c41a', fontWeight: '600', background: '#f6ffed', padding: '2px 6px', borderRadius: '4px' }}>+15%</span>
                      </div>
                    </div>
                    
                    <div style={{ 
                      background: 'linear-gradient(135deg, #f6ffed 0%, #f0f9ff 100%)',
                      borderRadius: '10px',
                      padding: '12px',
                      border: '1px solid rgba(24, 144, 255, 0.2)',
                      fontSize: '13px',
                      color: '#8c8c8c',
                      textAlign: 'center',
                      fontWeight: '600'
                    }}>
                      Crescimento mÃ©dio: +18.5%
                    </div>
                  </div>
                </div>
                
              </div>
            </Col>
            
            <Col xs={24} lg={8}>
              <div className="dashboard-card" style={{
                background: '#fff',
                borderRadius: '16px',
                padding: isMobile ? '12px' : '16px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                height: isMobile ? 'auto' : '380px',
                overflow: 'hidden'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{
                    width: isMobile ? '40px' : '48px',
                    height: isMobile ? '40px' : '48px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                    boxShadow: '0 4px 12px rgba(114, 46, 209, 0.3)'
                  }}>
                    <TrophyOutlined style={{ fontSize: isMobile ? '20px' : '22px', color: '#fff' }} />
                  </div>
                  <div>
                    <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: '600', color: '#262626', marginBottom: '2px' }}>
                      Top Empreendimentos
                    </div>
                    <div style={{ fontSize: isMobile ? '12px' : '13px', color: '#8c8c8c' }}>
                      Ranking por volume
                    </div>
                  </div>
                </div>
                
                <div style={{ marginBottom: '20px' }}>
                  {topEmpresas.slice(0, 3).map((empresa, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      padding: '12px 0',
                      borderBottom: index < 2 ? '1px solid #f0f0f0' : 'none'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <div style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          background: empresa.cor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: '12px',
                          fontSize: '12px',
                          color: '#fff',
                          fontWeight: '600',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                        }}>
                          {index + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: '#262626', marginBottom: '3px' }}>
                            {empresa.nome}
                          </div>
                          <div style={{ fontSize: '11px', color: '#8c8c8c', fontWeight: '500' }}>
                            R$ {empresa.faturamento.toLocaleString('pt-BR')} faturamento
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: '700', color: '#262626', marginBottom: '3px' }}>
                          {empresa.pacotes.toLocaleString('pt-BR')} pacotes
                        </div>
                        <div style={{ 
                          fontSize: '11px', 
                          color: empresa.crescimento.startsWith('+') ? '#52c41a' : '#f5222d',
                          fontWeight: '600',
                          background: empresa.crescimento.startsWith('+') ? '#f6ffed' : '#fff2f0',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          border: `1px solid ${empresa.crescimento.startsWith('+') ? '#b7eb8f' : '#ffccc7'}`
                        }}>
                          {empresa.crescimento}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div style={{ 
                    textAlign: 'center', 
                    padding: '8px 0', 
                    fontSize: '12px', 
                    color: '#8c8c8c',
                    fontWeight: '500',
                    background: 'linear-gradient(135deg, #f5f5f5 0%, #fafafa 100%)',
                    borderRadius: '6px',
                    marginTop: '8px'
                  }}>
                    + {topEmpresas.length - 3} empreendimentos
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </Content>

      {/* Sidebar do Mapa do Brasil - Apenas Desktop Grande */}
      {!isMobile && (
      <Sider 
          width={455} 
        style={{ 
          background: 'transparent',
            padding: '16px 0 16px 16px'
        }}
      >
        <Card
          className="dashboard-card"
          style={{
            height: '100%',
            width: '100%',
            overflow: 'visible'
          }}
            styles={{ body: { padding: '16px', height: '100%', width: '100%', overflow: 'visible' } }}
          >
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Text type='secondary'>Mapa indisponivel</Text></div>
        </Card>
      </Sider>
      )}
    </Layout>
  )
}

export default Dashboard


