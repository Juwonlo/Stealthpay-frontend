
import React from 'react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description }) => {
  return (
    <div className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-8 transition-all hover:border-[#8B5CF6] hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]">
      <div className="text-[#8B5CF6] mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-[#A1A1AA] text-sm leading-relaxed">{description}</p>
    </div>
  );
};

export default FeatureCard;
