import React from 'react';
import { LucideIcon } from 'lucide-react';

interface CategoryCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  gradient: string;
  onClick: () => void;
  image?: string;
}

export function CategoryCard({ icon: Icon, title, description, gradient, onClick, image }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 group"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-90`} />
      {image && (
        <img
          src={image}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity"
        />
      )}
      <div className="relative p-6 h-40 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <Icon className="w-10 h-10 text-white" />
        </div>
        <div className="text-left">
          <h3 className="text-xl font-bold text-white mb-1">{title}</h3>
          <p className="text-white/80 text-sm">{description}</p>
        </div>
      </div>
    </button>
  );
}
