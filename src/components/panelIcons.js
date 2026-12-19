import { Globe, Bot, ShoppingBag, HardDrive, UserCog, Layers } from 'lucide-react'

export function getPanelIcon(type) {
  if (type === 'ai') return Bot
  if (type === 'order') return ShoppingBag
  if (type === 'main') return Globe
  if (type === 'drive') return HardDrive
  if (type === 'accounts') return UserCog
  return Layers
}
