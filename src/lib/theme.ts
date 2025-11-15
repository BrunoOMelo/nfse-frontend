import type { ThemeConfig } from 'antd'

export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: '#4318FF',
    colorInfo: '#4318FF',
    colorSuccess: '#05CD99',
    colorWarning: '#F4B740',
    colorError: '#E31A1A',
    colorBgBase: '#F4F7FE',
    colorBgLayout: '#F4F7FE',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBorder: '#E5E8F0',
    colorBorderSecondary: '#EEF1FA',
    colorTextBase: '#2B3674',
    colorText: '#2B3674',
    colorTextSecondary: '#707FDD',
    colorTextTertiary: '#A3AED0',
    colorTextQuaternary: '#C3CEE3',
    fontFamily:
      'var(--font-poppins), "Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: 14,
    fontSizeSM: 12,
    fontSizeLG: 16,
    fontSizeHeading1: 34,
    fontSizeHeading2: 28,
    fontSizeHeading3: 22,
    fontSizeHeading4: 18,
    fontSizeHeading5: 16,
    lineHeight: 1.45,
    borderRadius: 16,
    borderRadiusLG: 24,
    borderRadiusSM: 12,
    borderRadiusXS: 10,
    controlHeight: 44,
    controlHeightLG: 52,
    controlHeightSM: 36,
    boxShadow:
      '0 16px 40px rgba(67, 24, 255, 0.08), 0 2px 12px rgba(17, 28, 68, 0.06)',
    boxShadowSecondary: '0 20px 60px rgba(17, 28, 68, 0.08)',
    boxShadowTertiary: '0 24px 80px rgba(17, 28, 68, 0.12)',
    motionDurationFast: '0.15s',
    motionDurationMid: '0.25s',
    motionDurationSlow: '0.35s',
  },
  components: {
    Layout: {
      headerBg: '#FFFFFF',
      bodyBg: '#F4F7FE',
      siderBg: '#111C44',
      triggerBg: '#111C44',
      triggerColor: '#FFFFFF',
    },
    Menu: {
      itemBg: 'transparent',
      itemColor: '#A3AED0',
      itemHoverColor: '#FFFFFF',
      itemSelectedColor: '#FFFFFF',
      itemSelectedBg: '#4318FF',
      itemHoverBg: 'rgba(67, 24, 255, 0.65)',
      borderRadius: 12,
      itemHeight: 52,
      itemPaddingInline: 18,
    },
    Button: {
      borderRadius: 12,
      controlHeight: 44,
      fontWeight: 600,
      primaryShadow: '0px 12px 40px rgba(67, 24, 255, 0.35)',
      defaultShadow: 'none',
    },
    Card: {
      borderRadiusLG: 20,
      paddingLG: 24,
      boxShadow:
        '0 18px 60px rgba(17, 28, 68, 0.08), 0 10px 30px rgba(67, 24, 255, 0.05)',
    },
    Statistic: {
      titleFontSize: 14,
      contentFontSize: 30,
    },
    Table: {
      headerBg: '#EEF1FA',
      headerColor: '#2B3674',
      rowHoverBg: 'rgba(67, 24, 255, 0.05)',
      borderColor: '#EEF1FA',
    },
    Input: {
      borderRadius: 12,
    },
    Select: {
      borderRadius: 12,
    },
    DatePicker: {
      borderRadius: 12,
    },
    Dropdown: {
      borderRadius: 16,
    },
  },
}

