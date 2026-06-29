// 2026-06-29 出差日支費計算機 — AppShell product layout
// 德國出差日費計算工具，含計算機/歷史紀錄/國家設定三頁

import type { Meta, StoryObj } from '@storybook/react'
import App from './App'

const meta: Meta<typeof App> = {
  title: 'Apps/expense-calculator/AppShell',
  component: App,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '出差日支費計算機 — 填寫出差週期、單號，選擇國家，逐日勾選是否含早午晚餐，自動計算日費扣除金額。\n\n' +
          '三頁功能:\n' +
          '- 計算機: 輸入行程 + 每日餐食勾選 + 自動計算\n' +
          '- 歷史紀錄: 查看已儲存的出差明細\n' +
          '- 國家設定: 管理各國日費率與餐食扣除額\n\n' +
          'SSOT: 只 import `@qijenchen/design-system` exports。',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof App>

export const Default: Story = {
  name: '出差日支費計算機',
}
