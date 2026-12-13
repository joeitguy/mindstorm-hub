import {
  BookOpenCheck,
  Briefcase,
  ClipboardList,
  Compass,
  FolderKanban,
  GitBranch,
  Globe,
  Headphones,
  Layers,
  Megaphone,
  NotebookPen,
  Package,
  ScanBarcode,
  ShoppingBag,
  Sparkles,
  Truck,
  Warehouse,
} from 'lucide-react';
import type { ComponentType } from 'react';

export const TILE_ICON_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'git-branch', label: 'Roadmap / Flow' },
  { value: 'notebook-pen', label: 'Notes & Requirements' },
  { value: 'megaphone', label: 'Leads & Ads' },
  { value: 'globe', label: 'External Portal' },
  { value: 'truck', label: 'Fulfillment' },
  { value: 'warehouse', label: 'Warehouse' },
  { value: 'scan-barcode', label: 'Barcode Search' },
  { value: 'book-open-check', label: 'Training & FAQ' },
  { value: 'shopping-bag', label: 'Storefront' },
  { value: 'package', label: 'Inventory' },
  { value: 'folder-kanban', label: 'Projects' },
  { value: 'clipboard-list', label: 'Checklist' },
  { value: 'headphones', label: 'Support' },
  { value: 'briefcase', label: 'Operations' },
  { value: 'compass', label: 'Directory' },
  { value: 'layers', label: 'Module' },
];

const ICON_MAP: Record<string, ComponentType<{ className?: string }>> = {
  'git-branch': GitBranch,
  'notebook-pen': NotebookPen,
  megaphone: Megaphone,
  globe: Globe,
  truck: Truck,
  warehouse: Warehouse,
  'scan-barcode': ScanBarcode,
  'book-open-check': BookOpenCheck,
  'shopping-bag': ShoppingBag,
  package: Package,
  'folder-kanban': FolderKanban,
  'clipboard-list': ClipboardList,
  headphones: Headphones,
  briefcase: Briefcase,
  compass: Compass,
  sparkles: Sparkles,
  layers: Layers,
};

export function TileIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
