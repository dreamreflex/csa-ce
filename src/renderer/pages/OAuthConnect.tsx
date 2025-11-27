import OAuthClientManager from '@/components/OAuthClientManager'

export default function OAuthConnect() {
  // 仅保留 OAuth 应用管理功能，隐藏原有的授权流程演示 Tab
  return <OAuthClientManager />
}

