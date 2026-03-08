/**
 * Tree Dropdown component
 */

import React, { useState } from 'react';
import clsx from 'clsx';
import { HiOutlineMinusSm } from 'react-icons/hi';
import { GoPlus } from 'react-icons/go';

export interface TreeNode {
  id?: string;
  label: string;
  value?: string;
  children?: TreeNode[];
  onClick?: () => void;
}

export interface TreeDropdownProps {
  data: TreeNode[];
  onSelectNode?: (node: TreeNode, path: string[]) => void;
  defaultExpanded?: boolean;
  className?: string;
}

export const TreeDropdown: React.FC<TreeDropdownProps> = ({
  data,
  onSelectNode,
  defaultExpanded = true,
  className,
}) => {
  const getAllLabels = (nodes: TreeNode[]): string[] => {
    let labels: string[] = [];
    nodes.forEach((node) => {
      labels.push(node.label);
      if (node.children) {
        labels = labels.concat(getAllLabels(node.children));
      }
    });
    return labels;
  };

  const [expandedNodes, setExpandedNodes] = useState<string[]>(
    defaultExpanded ? getAllLabels(data) : []
  );

  const getNodeKey = (node: TreeNode, path: string[], index: number) =>
    node.id ?? `${path.join('/')}/${node.label}-${index}`;

  const toggleNode = (nodeKey: string) => {
    setExpandedNodes((prev) =>
      prev.includes(nodeKey)
        ? prev.filter((n) => n !== nodeKey)
        : [...prev, nodeKey]
    );
  };

  const isExpanded = (nodeKey: string) => expandedNodes.includes(nodeKey);

  const renderTree = (nodes: TreeNode[], path: string[] = []): React.ReactNode => {
    return (
      <ul className="space-y-1">
        {nodes.map((node, index) => {
          const nodeKey = getNodeKey(node, path, index);

          return (
            <li key={nodeKey} className="ml-1 relative">
              <div
                className={clsx(
                  'cursor-pointer py-2 px-3 flex items-center rounded-md gap-2',
                  'hover:bg-(--muted) transition-all duration-200 group',
                  'text-(--foreground)'
                )}
                onClick={() => {
                  node.onClick?.();
                  onSelectNode?.(node, [...path, node.label]);
                }}
              >
                {node.children && node.children.length > 0 && (
                  <span
                    className="text-(--muted-foreground) z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleNode(nodeKey);
                    }}
                  >
                    {isExpanded(nodeKey) ? (
                      <HiOutlineMinusSm className="text-lg group-hover:bg-(--primary) group-hover:text-(--primary-foreground) bg-(--muted) border border-(--border) rounded transition-all duration-200" />
                    ) : (
                      <GoPlus className="text-lg group-hover:bg-(--primary) group-hover:text-(--primary-foreground) bg-(--muted) border border-(--border) rounded transition-all duration-200" />
                    )}
                  </span>
                )}
                <span className="flex-1 font-medium">{node.label}</span>
              </div>

              {node.children && node.children.length > 0 && index !== nodes.length - 1 && (
                <div
                  className={clsx(
                    'absolute left-7 top-10 w-px transition-all duration-500',
                    'bg-(--border)',
                    isExpanded(nodeKey) ? 'h-full opacity-100' : 'h-0 opacity-0'
                  )}
                />
              )}

              <div
                className={clsx(
                  'ml-6 overflow-hidden transition-all duration-500 ease-in-out',
                  isExpanded(nodeKey)
                    ? 'max-h-500 opacity-100'
                    : 'max-h-0 opacity-0'
                )}
              >
                {node.children && renderTree(node.children, [...path, node.label])}
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className={clsx('py-2', className)}>
      {renderTree(data)}
    </div>
  );
};

export default TreeDropdown;
