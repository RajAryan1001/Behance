import { Box, Brush, Layers, LayoutTemplate, PenTool, Sparkles } from 'lucide-react'

// Generic tool badges (our own icons — not product logos)
export const TOOL_BADGE = {
  AI: { icon: Sparkles, bg: '#EB1000', label: 'AI tools' },
  Vector: { icon: PenTool, bg: '#FF9A00', label: 'Vector' },
  Suite: { icon: Layers, bg: '#7B5CFF', label: 'Creative suite' },
  Layout: { icon: LayoutTemplate, bg: '#FF3366', label: 'Layout' },
  Paint: { icon: Brush, bg: '#00B3A6', label: 'Painting' },
  '3D': { icon: Box, bg: '#1F7AE0', label: '3D' },
}
