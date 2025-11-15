import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import { ConfigProvider } from 'antd'
import { AntdRegistry } from '@ant-design/nextjs-registry'
import './globals.css'
import '@/theme/muse/main.css'
import '@/theme/muse/responsive.css'
import { AuthSessionProvider } from '@/contexts/AuthSessionContext'
import { themeConfig } from '@/lib/theme'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Muse CT-e Portal',
  description: 'Operações de CT-e com o tema Muse Ant Design Dashboard.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={poppins.variable}>
      <body>
        <AntdRegistry>
          <ConfigProvider theme={themeConfig}>
            <AuthSessionProvider>{children}</AuthSessionProvider>
          </ConfigProvider>
        </AntdRegistry>
      </body>
    </html>
  )
}
